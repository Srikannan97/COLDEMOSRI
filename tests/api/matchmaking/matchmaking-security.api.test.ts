/**
 * @test Matchmaking Security API Tests
 * @description Comprehensive testing of matchmaking security edge function and anonymous compatibility features
 * @author API Testing Suite - Matchmaking Security Specialist
 */

import { createClient } from '@supabase/supabase-js';
import { describe, it, expect, beforeAll, afterAll, beforeEach, jest } from '@jest/globals';

// Test configuration
const MATCHMAKING_SECURITY_URL = `${process.env.SUPABASE_URL}/functions/v1/matchmaking-security`;
const TEST_TIMEOUT = 15000;

describe('Matchmaking Security API Tests', () => {
  let supabaseClient: any;
  let validAuthToken: string;
  let testUserId: string;
  let testCoupleId: string;
  let anonymousSessionData: any;

  beforeAll(async () => {
    // Initialize Supabase client
    supabaseClient = createClient(
      process.env.SUPABASE_URL || 'http://localhost:54321',
      process.env.SUPABASE_ANON_KEY || 'test-key'
    );

    // Create and authenticate test user
    const { data: authData, error: authError } = await supabaseClient.auth.signInWithPassword({
      email: 'matchmaking.test@heartconnect.com',
      password: 'test123456'
    });

    if (authError) {
      const { data: signUpData } = await supabaseClient.auth.signUp({
        email: 'matchmaking.test@heartconnect.com',
        password: 'test123456',
        options: {
          data: {
            name: 'Matchmaking Test User',
            user_type: 'individual'
          }
        }
      });
      testUserId = signUpData.user?.id;
      validAuthToken = signUpData.session?.access_token;
    } else {
      testUserId = authData.user.id;
      validAuthToken = authData.session.access_token;
    }

    // Create test couple
    const { data: coupleData } = await supabaseClient
      .from('couples')
      .insert({
        partner1_name: 'Matchmaking Partner 1',
        partner2_name: 'Matchmaking Partner 2',
        status: 'active',
        created_by: testUserId
      })
      .select()
      .single();

    testCoupleId = coupleData?.id;
  }, 30000);

  afterAll(async () => {
    // Cleanup test data
    try {
      await Promise.all([
        supabaseClient.from('anonymous_compatibility_sessions').delete().match({ created_by: testUserId }),
        supabaseClient.from('couples').delete().eq('id', testCoupleId)
      ]);
    } catch (error) {
      console.warn('Cleanup error:', error);
    }
  }, 15000);

  beforeEach(() => {
    anonymousSessionData = null;
  });

  describe('Anonymous Compatibility Session Creation', () => {
    it('should create anonymous compatibility session successfully', async () => {
      const requestBody = {
        operation: 'create_anonymous_compatibility',
        data: {
          partner_a_data: {
            psychologicalProfile: {
              personalityType: 'ENFP',
              emotionalIntelligence: 8.5,
              communicationStyle: 'expressive',
              values: ['adventure', 'growth', 'authenticity']
            },
            spiritualInsights: {
              astrologySign: 'Leo',
              numerologyPath: 7,
              spiritualAlignment: 'high',
              practiceTypes: ['meditation', 'yoga']
            },
            preferences: {
              ageRange: [25, 35],
              relationshipGoals: 'long-term',
              lifestyle: 'active',
              dealBreakers: ['dishonesty', 'lack-of-ambition']
            }
          },
          partner_b_data: {
            psychologicalProfile: {
              personalityType: 'INFJ',
              emotionalIntelligence: 9.0,
              communicationStyle: 'thoughtful',
              values: ['depth', 'authenticity', 'growth']
            },
            spiritualInsights: {
              astrologySign: 'Virgo',
              numerologyPath: 4,
              spiritualAlignment: 'high',
              practiceTypes: ['journaling', 'meditation']
            },
            preferences: {
              ageRange: [28, 38],
              relationshipGoals: 'long-term',
              lifestyle: 'balanced',
              dealBreakers: ['dishonesty', 'poor-communication']
            }
          },
          compatibility_scores: {
            overall: 85,
            psychological: 82,
            spiritual: 88,
            lifestyle: 80
          }
        },
        userToken: validAuthToken
      };

      const response = await fetch(MATCHMAKING_SECURITY_URL, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${validAuthToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestBody)
      });

      expect(response.status).toBe(200);
      
      const result = await response.json();
      expect(result.success).toBe(true);
      expect(result.data).toBeDefined();

      // Validate session structure
      expect(result.data).toHaveProperty('session_id');
      expect(result.data).toHaveProperty('partner_a_access_token');
      expect(result.data).toHaveProperty('partner_b_access_token');
      expect(result.data).toHaveProperty('session_expiry');
      expect(result.data).toHaveProperty('encryption_key');

      // Validate session ID format
      expect(result.data.session_id).toMatch(/^anon_\d+_[a-zA-Z0-9]+$/);

      // Store for later tests
      anonymousSessionData = result.data;

      // Validate tokens are different
      expect(result.data.partner_a_access_token).not.toBe(result.data.partner_b_access_token);

      // Validate expiry is in future
      const expiryTime = new Date(result.data.session_expiry);
      expect(expiryTime.getTime()).toBeGreaterThan(Date.now());

      // Validate encryption key
      expect(result.data.encryption_key).toBeDefined();
      expect(result.data.encryption_key.length).toBeGreaterThan(32);
    }, TEST_TIMEOUT);

    it('should validate required partner data fields', async () => {
      const incompleteRequestBody = {
        operation: 'create_anonymous_compatibility',
        data: {
          partner_a_data: {
            // Missing psychologicalProfile
            spiritualInsights: {
              astrologySign: 'Leo'
            }
          },
          partner_b_data: {
            psychologicalProfile: {
              personalityType: 'INFJ'
            }
            // Missing spiritualInsights
          }
        },
        userToken: validAuthToken
      };

      const response = await fetch(MATCHMAKING_SECURITY_URL, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${validAuthToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(incompleteRequestBody)
      });

      expect(response.status).toBe(400);
      
      const result = await response.json();
      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
      expect(result.error.code).toBe('INVALID_PARTNER_DATA');
    }, TEST_TIMEOUT);

    it('should require valid authentication token', async () => {
      const requestBody = {
        operation: 'create_anonymous_compatibility',
        data: {
          partner_a_data: { psychologicalProfile: { personalityType: 'ENFP' } },
          partner_b_data: { psychologicalProfile: { personalityType: 'INFJ' } }
        },
        userToken: 'invalid-token'
      };

      const response = await fetch(MATCHMAKING_SECURITY_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestBody)
      });

      expect(response.status).toBe(401);
      
      const result = await response.json();
      expect(result.success).toBe(false);
      expect(result.error.code).toBe('UNAUTHORIZED');
    }, TEST_TIMEOUT);

    it('should enforce rate limiting for session creation', async () => {
      const requestBody = {
        operation: 'create_anonymous_compatibility',
        data: {
          partner_a_data: { 
            psychologicalProfile: { personalityType: 'ENFP' },
            spiritualInsights: { astrologySign: 'Leo' }
          },
          partner_b_data: { 
            psychologicalProfile: { personalityType: 'INFJ' },
            spiritualInsights: { astrologySign: 'Virgo' }
          }
        },
        userToken: validAuthToken
      };

      // Make multiple rapid requests
      const promises = Array(10).fill(0).map(() =>
        fetch(MATCHMAKING_SECURITY_URL, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${validAuthToken}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(requestBody)
        })
      );

      const responses = await Promise.all(promises);
      const statusCodes = responses.map(r => r.status);
      
      // Should have some rate limited responses
      expect(statusCodes.filter(code => code === 429).length).toBeGreaterThan(0);
    }, TEST_TIMEOUT * 2);
  });

  describe('Anonymous Session Management', () => {
    beforeEach(async () => {
      // Create a session for testing
      if (!anonymousSessionData) {
        const response = await fetch(MATCHMAKING_SECURITY_URL, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${validAuthToken}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            operation: 'create_anonymous_compatibility',
            data: {
              partner_a_data: { 
                psychologicalProfile: { personalityType: 'ENFP' },
                spiritualInsights: { astrologySign: 'Leo' }
              },
              partner_b_data: { 
                psychologicalProfile: { personalityType: 'INFJ' },
                spiritualInsights: { astrologySign: 'Virgo' }
              }
            },
            userToken: validAuthToken
          })
        });

        const result = await response.json();
        anonymousSessionData = result.data;
      }
    });

    it('should retrieve session status with valid token', async () => {
      const response = await fetch(MATCHMAKING_SECURITY_URL, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${validAuthToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          operation: 'get_session_status',
          data: {
            session_id: anonymousSessionData.session_id,
            access_token: anonymousSessionData.partner_a_access_token
          },
          userToken: validAuthToken
        })
      });

      expect(response.status).toBe(200);
      
      const result = await response.json();
      expect(result.success).toBe(true);
      expect(result.data).toBeDefined();

      expect(result.data).toHaveProperty('session_status');
      expect(result.data).toHaveProperty('expires_at');
      expect(result.data).toHaveProperty('partner_status');
      expect(result.data).toHaveProperty('compatibility_revealed');

      expect(['active', 'expired', 'completed']).toContain(result.data.session_status);
    }, TEST_TIMEOUT);

    it('should validate session access tokens', async () => {
      const response = await fetch(MATCHMAKING_SECURITY_URL, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${validAuthToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          operation: 'validate_session_access',
          data: {
            session_id: anonymousSessionData.session_id,
            access_token: 'invalid-access-token'
          },
          userToken: validAuthToken
        })
      });

      expect(response.status).toBe(403);
      
      const result = await response.json();
      expect(result.success).toBe(false);
      expect(result.error.code).toBe('INVALID_ACCESS_TOKEN');
    }, TEST_TIMEOUT);

    it('should handle session expiration gracefully', async () => {
      // Create session with very short expiry for testing
      const shortExpiryResponse = await fetch(MATCHMAKING_SECURITY_URL, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${validAuthToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          operation: 'create_anonymous_compatibility',
          data: {
            partner_a_data: { 
              psychologicalProfile: { personalityType: 'ENFP' },
              spiritualInsights: { astrologySign: 'Leo' }
            },
            partner_b_data: { 
              psychologicalProfile: { personalityType: 'INFJ' },
              spiritualInsights: { astrologySign: 'Virgo' }
            },
            session_duration_minutes: 1 // Very short for testing
          },
          userToken: validAuthToken
        })
      });

      const shortExpirySession = (await shortExpiryResponse.json()).data;

      // Wait for expiration (simulate by checking status after delay)
      await new Promise(resolve => setTimeout(resolve, 2000));

      const statusResponse = await fetch(MATCHMAKING_SECURITY_URL, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${validAuthToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          operation: 'get_session_status',
          data: {
            session_id: shortExpirySession.session_id,
            access_token: shortExpirySession.partner_a_access_token
          },
          userToken: validAuthToken
        })
      });

      const statusResult = await statusResponse.json();
      
      // Should handle expired session gracefully
      expect(statusResponse.status).toBeLessThanOrEqual(403);
      if (statusResult.success) {
        expect(statusResult.data.session_status).toBe('expired');
      }
    }, TEST_TIMEOUT);

    it('should cleanup expired sessions automatically', async () => {
      const response = await fetch(MATCHMAKING_SECURITY_URL, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${validAuthToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          operation: 'cleanup_expired_sessions',
          userToken: validAuthToken
        })
      });

      expect(response.status).toBe(200);
      
      const result = await response.json();
      expect(result.success).toBe(true);
      expect(result.data).toBeDefined();

      expect(result.data).toHaveProperty('cleaned_sessions');
      expect(result.data).toHaveProperty('remaining_active');
      
      expect(typeof result.data.cleaned_sessions).toBe('number');
      expect(typeof result.data.remaining_active).toBe('number');
      expect(result.data.cleaned_sessions).toBeGreaterThanOrEqual(0);
    }, TEST_TIMEOUT);
  });

  describe('Compatibility Analysis and Revelation', () => {
    beforeEach(async () => {
      if (!anonymousSessionData) {
        const response = await fetch(MATCHMAKING_SECURITY_URL, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${validAuthToken}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            operation: 'create_anonymous_compatibility',
            data: {
              partner_a_data: { 
                psychologicalProfile: { 
                  personalityType: 'ENFP',
                  emotionalIntelligence: 8.5,
                  values: ['adventure', 'growth']
                },
                spiritualInsights: { 
                  astrologySign: 'Leo',
                  numerologyPath: 7
                },
                preferences: {
                  relationshipGoals: 'long-term',
                  lifestyle: 'active'
                }
              },
              partner_b_data: { 
                psychologicalProfile: { 
                  personalityType: 'INFJ',
                  emotionalIntelligence: 9.0,
                  values: ['depth', 'authenticity']
                },
                spiritualInsights: { 
                  astrologySign: 'Virgo',
                  numerologyPath: 4
                },
                preferences: {
                  relationshipGoals: 'long-term',
                  lifestyle: 'balanced'
                }
              }
            },
            userToken: validAuthToken
          })
        });

        anonymousSessionData = (await response.json()).data;
      }
    });

    it('should calculate compatibility scores accurately', async () => {
      const response = await fetch(MATCHMAKING_SECURITY_URL, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${validAuthToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          operation: 'calculate_compatibility',
          data: {
            session_id: anonymousSessionData.session_id,
            include_detailed_analysis: true
          },
          userToken: validAuthToken
        })
      });

      expect(response.status).toBe(200);
      
      const result = await response.json();
      expect(result.success).toBe(true);
      expect(result.data).toBeDefined();

      // Validate compatibility analysis structure
      expect(result.data).toHaveProperty('overall_compatibility');
      expect(result.data).toHaveProperty('category_scores');
      expect(result.data).toHaveProperty('strengths');
      expect(result.data).toHaveProperty('challenges');
      expect(result.data).toHaveProperty('recommendations');

      // Validate overall compatibility score
      expect(typeof result.data.overall_compatibility).toBe('number');
      expect(result.data.overall_compatibility).toBeGreaterThanOrEqual(0);
      expect(result.data.overall_compatibility).toBeLessThanOrEqual(100);

      // Validate category scores
      expect(result.data.category_scores).toHaveProperty('psychological_match');
      expect(result.data.category_scores).toHaveProperty('spiritual_alignment');
      expect(result.data.category_scores).toHaveProperty('lifestyle_compatibility');
      expect(result.data.category_scores).toHaveProperty('values_alignment');

      Object.values(result.data.category_scores).forEach((score: any) => {
        expect(typeof score).toBe('number');
        expect(score).toBeGreaterThanOrEqual(0);
        expect(score).toBeLessThanOrEqual(100);
      });

      // Validate analysis arrays
      expect(Array.isArray(result.data.strengths)).toBe(true);
      expect(Array.isArray(result.data.challenges)).toBe(true);
      expect(Array.isArray(result.data.recommendations)).toBe(true);

      if (result.data.strengths.length > 0) {
        result.data.strengths.forEach((strength: any) => {
          expect(strength).toHaveProperty('category');
          expect(strength).toHaveProperty('description');
          expect(strength).toHaveProperty('impact_score');
        });
      }
    }, TEST_TIMEOUT);

    it('should handle mutual compatibility revelation', async () => {
      // Both partners need to agree to reveal compatibility
      const partnerAReveal = await fetch(MATCHMAKING_SECURITY_URL, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${validAuthToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          operation: 'request_compatibility_reveal',
          data: {
            session_id: anonymousSessionData.session_id,
            access_token: anonymousSessionData.partner_a_access_token,
            consent: true
          },
          userToken: validAuthToken
        })
      });

      expect(partnerAReveal.status).toBe(200);
      
      const partnerAResult = await partnerAReveal.json();
      expect(partnerAResult.success).toBe(true);
      expect(partnerAResult.data.awaiting_partner_consent).toBe(true);

      // Partner B also consents
      const partnerBReveal = await fetch(MATCHMAKING_SECURITY_URL, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${validAuthToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          operation: 'request_compatibility_reveal',
          data: {
            session_id: anonymousSessionData.session_id,
            access_token: anonymousSessionData.partner_b_access_token,
            consent: true
          },
          userToken: validAuthToken
        })
      });

      expect(partnerBReveal.status).toBe(200);
      
      const partnerBResult = await partnerBReveal.json();
      expect(partnerBResult.success).toBe(true);
      expect(partnerBResult.data.compatibility_revealed).toBe(true);
      expect(partnerBResult.data.compatibility_analysis).toBeDefined();
    }, TEST_TIMEOUT);

    it('should protect against unilateral revelation', async () => {
      // Create new session for this test
      const newSessionResponse = await fetch(MATCHMAKING_SECURITY_URL, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${validAuthToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          operation: 'create_anonymous_compatibility',
          data: {
            partner_a_data: { 
              psychologicalProfile: { personalityType: 'ENFP' },
              spiritualInsights: { astrologySign: 'Leo' }
            },
            partner_b_data: { 
              psychologicalProfile: { personalityType: 'INFJ' },
              spiritualInsights: { astrologySign: 'Virgo' }
            }
          },
          userToken: validAuthToken
        })
      });

      const newSession = (await newSessionResponse.json()).data;

      // Only Partner A requests revelation
      const response = await fetch(MATCHMAKING_SECURITY_URL, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${validAuthToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          operation: 'force_compatibility_reveal',
          data: {
            session_id: newSession.session_id,
            access_token: newSession.partner_a_access_token
          },
          userToken: validAuthToken
        })
      });

      // Should be denied
      expect(response.status).toBe(403);
      
      const result = await response.json();
      expect(result.success).toBe(false);
      expect(result.error.code).toBe('UNAUTHORIZED_REVELATION');
    }, TEST_TIMEOUT);

    it('should handle compatibility revelation rejection', async () => {
      // Create new session
      const newSessionResponse = await fetch(MATCHMAKING_SECURITY_URL, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${validAuthToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          operation: 'create_anonymous_compatibility',
          data: {
            partner_a_data: { 
              psychologicalProfile: { personalityType: 'ENFP' },
              spiritualInsights: { astrologySign: 'Leo' }
            },
            partner_b_data: { 
              psychologicalProfile: { personalityType: 'INFJ' },
              spiritualInsights: { astrologySign: 'Virgo' }
            }
          },
          userToken: validAuthToken
        })
      });

      const newSession = (await newSessionResponse.json()).data;

      // Partner A requests revelation
      await fetch(MATCHMAKING_SECURITY_URL, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${validAuthToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          operation: 'request_compatibility_reveal',
          data: {
            session_id: newSession.session_id,
            access_token: newSession.partner_a_access_token,
            consent: true
          },
          userToken: validAuthToken
        })
      });

      // Partner B rejects revelation
      const partnerBResponse = await fetch(MATCHMAKING_SECURITY_URL, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${validAuthToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          operation: 'request_compatibility_reveal',
          data: {
            session_id: newSession.session_id,
            access_token: newSession.partner_b_access_token,
            consent: false
          },
          userToken: validAuthToken
        })
      });

      expect(partnerBResponse.status).toBe(200);
      
      const result = await partnerBResponse.json();
      expect(result.success).toBe(true);
      expect(result.data.compatibility_revealed).toBe(false);
      expect(result.data.session_ended).toBe(true);
    }, TEST_TIMEOUT);
  });

  describe('Data Privacy and Security', () => {
    it('should encrypt sensitive partner data', async () => {
      const response = await fetch(MATCHMAKING_SECURITY_URL, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${validAuthToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          operation: 'get_encrypted_partner_data',
          data: {
            session_id: anonymousSessionData.session_id,
            access_token: anonymousSessionData.partner_a_access_token
          },
          userToken: validAuthToken
        })
      });

      expect(response.status).toBe(200);
      
      const result = await response.json();
      expect(result.success).toBe(true);
      expect(result.data).toBeDefined();

      expect(result.data).toHaveProperty('encrypted_data');
      expect(result.data).toHaveProperty('encryption_metadata');

      // Encrypted data should not contain plaintext sensitive information
      const encryptedString = JSON.stringify(result.data.encrypted_data);
      expect(encryptedString).not.toContain('ENFP'); // Shouldn't contain raw personality data
      expect(encryptedString).not.toContain('Leo'); // Shouldn't contain raw astrology data
    }, TEST_TIMEOUT);

    it('should implement proper data anonymization', async () => {
      const response = await fetch(MATCHMAKING_SECURITY_URL, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${validAuthToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          operation: 'anonymize_session_data',
          data: {
            session_id: anonymousSessionData.session_id
          },
          userToken: validAuthToken
        })
      });

      expect(response.status).toBe(200);
      
      const result = await response.json();
      expect(result.success).toBe(true);
      expect(result.data).toBeDefined();

      expect(result.data).toHaveProperty('anonymization_complete');
      expect(result.data).toHaveProperty('data_retention_policy');
      expect(result.data).toHaveProperty('anonymized_analytics_preserved');

      expect(result.data.anonymization_complete).toBe(true);
      expect(typeof result.data.data_retention_policy).toBe('string');
    }, TEST_TIMEOUT);

    it('should validate secure session termination', async () => {
      // Create session for termination test
      const sessionResponse = await fetch(MATCHMAKING_SECURITY_URL, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${validAuthToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          operation: 'create_anonymous_compatibility',
          data: {
            partner_a_data: { 
              psychologicalProfile: { personalityType: 'ENFP' },
              spiritualInsights: { astrologySign: 'Leo' }
            },
            partner_b_data: { 
              psychologicalProfile: { personalityType: 'INFJ' },
              spiritualInsights: { astrologySign: 'Virgo' }
            }
          },
          userToken: validAuthToken
        })
      });

      const sessionData = (await sessionResponse.json()).data;

      // Terminate session
      const terminateResponse = await fetch(MATCHMAKING_SECURITY_URL, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${validAuthToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          operation: 'terminate_session',
          data: {
            session_id: sessionData.session_id,
            access_token: sessionData.partner_a_access_token,
            secure_cleanup: true
          },
          userToken: validAuthToken
        })
      });

      expect(terminateResponse.status).toBe(200);
      
      const result = await terminateResponse.json();
      expect(result.success).toBe(true);
      expect(result.data.session_terminated).toBe(true);
      expect(result.data.data_cleaned).toBe(true);

      // Verify session is no longer accessible
      const statusResponse = await fetch(MATCHMAKING_SECURITY_URL, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${validAuthToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          operation: 'get_session_status',
          data: {
            session_id: sessionData.session_id,
            access_token: sessionData.partner_a_access_token
          },
          userToken: validAuthToken
        })
      });

      expect(statusResponse.status).toBe(404);
    }, TEST_TIMEOUT);

    it('should implement audit logging for security operations', async () => {
      const response = await fetch(MATCHMAKING_SECURITY_URL, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${validAuthToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          operation: 'get_security_audit_log',
          data: {
            session_id: anonymousSessionData.session_id
          },
          userToken: validAuthToken
        })
      });

      expect(response.status).toBe(200);
      
      const result = await response.json();
      expect(result.success).toBe(true);
      expect(result.data).toBeDefined();

      expect(result.data).toHaveProperty('audit_events');
      expect(Array.isArray(result.data.audit_events)).toBe(true);

      if (result.data.audit_events.length > 0) {
        result.data.audit_events.forEach((event: any) => {
          expect(event).toHaveProperty('timestamp');
          expect(event).toHaveProperty('event_type');
          expect(event).toHaveProperty('user_id');
          expect(event).toHaveProperty('session_id');
          expect(event).toHaveProperty('ip_address');
          expect(event).toHaveProperty('user_agent');
        });
      }
    }, TEST_TIMEOUT);
  });

  describe('Error Handling and Edge Cases', () => {
    it('should handle malformed request bodies gracefully', async () => {
      const response = await fetch(MATCHMAKING_SECURITY_URL, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${validAuthToken}`,
          'Content-Type': 'application/json'
        },
        body: '{ invalid json }'
      });

      expect(response.status).toBe(400);
      
      const result = await response.json();
      expect(result.success).toBe(false);
      expect(result.error.code).toBe('MALFORMED_REQUEST');
    }, TEST_TIMEOUT);

    it('should validate operation parameter', async () => {
      const response = await fetch(MATCHMAKING_SECURITY_URL, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${validAuthToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          operation: 'invalid_operation',
          data: {},
          userToken: validAuthToken
        })
      });

      expect(response.status).toBe(400);
      
      const result = await response.json();
      expect(result.success).toBe(false);
      expect(result.error.code).toBe('INVALID_OPERATION');
    }, TEST_TIMEOUT);

    it('should handle concurrent session operations', async () => {
      // Create multiple operations on the same session simultaneously
      const operations = [
        'get_session_status',
        'calculate_compatibility',
        'get_encrypted_partner_data'
      ];

      const promises = operations.map(operation =>
        fetch(MATCHMAKING_SECURITY_URL, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${validAuthToken}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            operation,
            data: {
              session_id: anonymousSessionData.session_id,
              access_token: anonymousSessionData.partner_a_access_token
            },
            userToken: validAuthToken
          })
        })
      );

      const responses = await Promise.all(promises);
      
      // All should complete successfully or fail gracefully
      responses.forEach(response => {
        expect([200, 400, 403, 429, 500]).toContain(response.status);
      });
    }, TEST_TIMEOUT);

    it('should handle database connection failures', async () => {
      // This test simulates database connectivity issues
      const response = await fetch(MATCHMAKING_SECURITY_URL, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${validAuthToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          operation: 'simulate_db_failure',
          data: {
            failure_type: 'connection_timeout'
          },
          userToken: validAuthToken
        })
      });

      // Should handle gracefully with proper error response
      expect([500, 503]).toContain(response.status);
      
      const result = await response.json();
      expect(result.success).toBe(false);
      expect(result.error.code).toMatch(/DATABASE_|SERVICE_/);
    }, TEST_TIMEOUT);

    it('should implement proper CORS headers', async () => {
      const response = await fetch(MATCHMAKING_SECURITY_URL, {
        method: 'OPTIONS',
        headers: {
          'Origin': 'https://heartconnect.com',
          'Access-Control-Request-Method': 'POST',
          'Access-Control-Request-Headers': 'Authorization, Content-Type'
        }
      });

      expect(response.status).toBeLessThanOrEqual(204);
      expect(response.headers.get('Access-Control-Allow-Origin')).toBeDefined();
      expect(response.headers.get('Access-Control-Allow-Methods')).toBeDefined();
      expect(response.headers.get('Access-Control-Allow-Headers')).toBeDefined();
    }, TEST_TIMEOUT);

    it('should validate session capacity limits', async () => {
      // Test creating too many sessions rapidly
      const sessionPromises = Array(20).fill(0).map((_, index) =>
        fetch(MATCHMAKING_SECURITY_URL, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${validAuthToken}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            operation: 'create_anonymous_compatibility',
            data: {
              partner_a_data: { 
                psychologicalProfile: { personalityType: 'ENFP' },
                spiritualInsights: { astrologySign: 'Leo' }
              },
              partner_b_data: { 
                psychologicalProfile: { personalityType: 'INFJ' },
                spiritualInsights: { astrologySign: 'Virgo' }
              }
            },
            userToken: validAuthToken
          })
        })
      );

      const responses = await Promise.allSettled(sessionPromises);
      const statusCodes = responses.map(r => 
        r.status === 'fulfilled' ? r.value.status : 500
      );

      // Should have some capacity limited responses
      expect(statusCodes.filter(code => [429, 503].includes(code)).length).toBeGreaterThan(0);
    }, TEST_TIMEOUT * 2);
  });
});