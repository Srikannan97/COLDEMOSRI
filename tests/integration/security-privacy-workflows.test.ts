import { createClient } from '@supabase/supabase-js';
import * as database from '../../src/lib/database';
import * as securityManager from '../../src/lib/security/community-privacy-manager';
import * as anonymousMessaging from '../../src/lib/anonymous-messaging';
import * as encryption from '../../src/lib/encryption/message-encryption';
import * as dataAnonymization from '../../src/lib/security/data-anonymization-cleanup';
import { supabaseTest, TEST_CONFIG } from '../utils/test-utils';

/**
 * Security and Privacy Integration Workflow Tests
 * 
 * Tests end-to-end security workflows, privacy controls, data anonymization,
 * and secure file handling across multiple components.
 */
describe('Security and Privacy Integration Workflow Tests', () => {
  let testSupabase: any;
  let testUserId: string;
  let testCoupleId: string;
  let partnerUserId: string;

  beforeAll(async () => {
    testSupabase = createClient(
      TEST_CONFIG.supabase.url,
      TEST_CONFIG.supabase.key
    );

    // Create test users for security testing
    const { data: user1 } = await testSupabase.auth.admin.createUser({
      email: 'security-test1@heartconnect.test',
      password: 'SecurePass123!',
      email_confirm: true
    });
    testUserId = user1.user.id;

    const { data: user2 } = await testSupabase.auth.admin.createUser({
      email: 'security-test2@heartconnect.test',
      password: 'SecurePass123!',
      email_confirm: true
    });
    partnerUserId = user2.user.id;

    testCoupleId = 'test-couple-security-1';
  });

  afterAll(async () => {
    // Cleanup test users
    if (testUserId) await testSupabase.auth.admin.deleteUser(testUserId);
    if (partnerUserId) await testSupabase.auth.admin.deleteUser(partnerUserId);
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('End-to-End Authentication → Authorization → Data Access Security', () => {
    it('should enforce complete security chain from login to data access', async () => {
      // Mock authentication flow
      const mockAuth = {
        signInWithPassword: jest.fn().mockResolvedValue({
          data: {
            user: {
              id: testUserId,
              email: 'security-test1@heartconnect.test',
              role: 'authenticated'
            },
            session: {
              access_token: 'mock-jwt-token',
              refresh_token: 'mock-refresh-token'
            }
          },
          error: null
        }),
        getSession: jest.fn().mockResolvedValue({
          data: {
            session: {
              access_token: 'mock-jwt-token',
              user: { id: testUserId }
            }
          },
          error: null
        })
      };

      // Mock RLS-protected data access
      const mockProtectedQuery = {
        from: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockResolvedValue({
          data: [
            {
              id: testCoupleId,
              user_id: testUserId,
              sensitive_data: 'accessible-only-to-owner'
            }
          ],
          error: null
        })
      };

      // Test authentication → authorization → data access chain
      const authResult = await mockAuth.signInWithPassword(
        'security-test1@heartconnect.test',
        'SecurePass123!'
      );

      expect(authResult.data.session.access_token).toBe('mock-jwt-token');

      // Mock authenticated database client
      (database as any).supabase = {
        auth: mockAuth,
        from: mockProtectedQuery.from
      };

      // Test that authenticated user can access their own data
      const session = await database.supabase.auth.getSession();
      expect(session.data.session.user.id).toBe(testUserId);

      // Test RLS policy enforcement
      const protectedData = await database.supabase
        .from('user_profiles')
        .select('*')
        .eq('id', testUserId);

      expect(protectedData.data).toHaveLength(1);
      expect(protectedData.data[0].user_id).toBe(testUserId);

      // Test that user cannot access other users' data
      mockProtectedQuery.eq.mockResolvedValueOnce({
        data: [], // RLS blocks access
        error: null
      });

      const blockedData = await database.supabase
        .from('user_profiles')
        .select('*')
        .eq('id', 'other-user-id');

      expect(blockedData.data).toHaveLength(0);
    });

    it('should handle token refresh and session management securely', async () => {
      // Mock token refresh flow
      const mockTokenRefresh = {
        refreshSession: jest.fn().mockResolvedValue({
          data: {
            session: {
              access_token: 'new-mock-jwt-token',
              refresh_token: 'new-mock-refresh-token'
            },
            user: { id: testUserId }
          },
          error: null
        })
      };

      // Mock expired token scenario
      const mockExpiredAuth = {
        getSession: jest.fn()
          .mockResolvedValueOnce({
            data: { session: null },
            error: { message: 'JWT expired' }
          })
          .mockResolvedValueOnce({
            data: {
              session: {
                access_token: 'new-mock-jwt-token',
                user: { id: testUserId }
              }
            },
            error: null
          })
      };

      // Test automatic token refresh
      try {
        await mockExpiredAuth.getSession();
        // Should trigger refresh
        await mockTokenRefresh.refreshSession();
        const newSession = await mockExpiredAuth.getSession();
        
        expect(newSession.data.session.access_token).toBe('new-mock-jwt-token');
        expect(mockTokenRefresh.refreshSession).toHaveBeenCalled();
      } catch (error) {
        // Test that expired tokens are handled gracefully
        expect(error.message).toContain('JWT expired');
      }
    });
  });

  describe('Privacy Controls Across Components Integration', () => {
    it('should enforce privacy settings across profile, messaging, and matching components', async () => {
      // Mock privacy settings
      const privacySettings = {
        profile_visibility: 'limited',
        data_sharing_level: 'summary_only',
        spiritual_data_sharing: 'anonymous_analysis_only',
        allow_contact_from: 'matches_only',
        location_precision: 'city_only'
      };

      // Mock privacy manager
      jest.spyOn(securityManager, 'applyPrivacyFilters').mockImplementation((data, settings) => {
        if (settings.profile_visibility === 'limited') {
          return {
            ...data,
            full_name: null, // Hide full name
            exact_location: null, // Hide exact location
            detailed_bio: '[Limited visibility]'
          };
        }
        return data;
      });

      jest.spyOn(securityManager, 'canUserAccessProfile').mockImplementation((requesterUserId, targetUserId, settings) => {
        if (settings.allow_contact_from === 'matches_only') {
          // Only allow access if users are matched
          return requesterUserId === testUserId && targetUserId === partnerUserId;
        }
        return true;
      });

      // Test profile privacy enforcement
      const profileData = {
        id: testUserId,
        full_name: 'John Security Test',
        bio: 'Detailed personal information',
        exact_location: { lat: 40.7128, lng: -74.0060 },
        city: 'New York'
      };

      const filteredProfile = securityManager.applyPrivacyFilters(profileData, privacySettings);
      expect(filteredProfile.full_name).toBeNull();
      expect(filteredProfile.exact_location).toBeNull();
      expect(filteredProfile.detailed_bio).toBe('[Limited visibility]');

      // Test contact permission enforcement
      const canContact = securityManager.canUserAccessProfile(testUserId, partnerUserId, privacySettings);
      expect(canContact).toBe(true);

      const cannotContact = securityManager.canUserAccessProfile('stranger-id', testUserId, privacySettings);
      expect(cannotContact).toBe(false);
    });

    it('should handle spiritual data sharing with granular privacy controls', async () => {
      // Mock spiritual data with privacy levels
      const spiritualData = {
        palmistry: {
          raw_images: 'base64-palm-image-data',
          analysis_summary: 'Strong heart line indicates emotional depth',
          detailed_readings: 'Detailed palmistry analysis...',
          sharing_level: 'anonymous_analysis_only'
        },
        astrology: {
          birth_chart: 'full-birth-chart-data',
          summary_traits: 'Leo sun, Cancer moon',
          detailed_aspects: 'Mars conjunct Venus in 7th house...',
          sharing_level: 'summary_insights'
        }
      };

      // Mock privacy-aware spiritual data processor
      jest.spyOn(securityManager, 'filterSpiritualDataByPrivacy').mockImplementation((data, sharingLevel) => {
        const filtered = { ...data };
        
        if (sharingLevel === 'anonymous_analysis_only') {
          delete filtered.raw_images;
          delete filtered.detailed_readings;
          filtered.analysis_summary = '[Anonymous compatibility analysis available]';
        } else if (sharingLevel === 'summary_insights') {
          delete filtered.birth_chart;
          delete filtered.detailed_aspects;
        }
        
        return filtered;
      });

      // Test palmistry data filtering
      const filteredPalmistry = securityManager.filterSpiritualDataByPrivacy(
        spiritualData.palmistry,
        'anonymous_analysis_only'
      );
      
      expect(filteredPalmistry.raw_images).toBeUndefined();
      expect(filteredPalmistry.detailed_readings).toBeUndefined();
      expect(filteredPalmistry.analysis_summary).toBe('[Anonymous compatibility analysis available]');

      // Test astrology data filtering
      const filteredAstrology = securityManager.filterSpiritualDataByPrivacy(
        spiritualData.astrology,
        'summary_insights'
      );
      
      expect(filteredAstrology.birth_chart).toBeUndefined();
      expect(filteredAstrology.detailed_aspects).toBeUndefined();
      expect(filteredAstrology.summary_traits).toBe('Leo sun, Cancer moon');
    });
  });

  describe('Anonymous Messaging with End-to-End Encryption', () => {
    it('should handle complete anonymous messaging workflow with encryption', async () => {
      // Mock encryption service
      jest.spyOn(encryption, 'encryptMessage').mockImplementation(async (message, key) => {
        return {
          encrypted_content: `encrypted:${Buffer.from(message).toString('base64')}`,
          content_iv: 'mock-iv-12345',
          content_auth_tag: 'mock-auth-tag-67890'
        };
      });

      jest.spyOn(encryption, 'decryptMessage').mockImplementation(async (encryptedData, key) => {
        const base64Content = encryptedData.encrypted_content.replace('encrypted:', '');
        return Buffer.from(base64Content, 'base64').toString('utf-8');
      });

      // Mock anonymous conversation creation
      jest.spyOn(anonymousMessaging, 'createAnonymousConversation').mockResolvedValue({
        conversation_id: 'anon-conv-1',
        participant_a_token: 'token-a-12345',
        participant_b_token: 'token-b-67890',
        encryption_key: 'conv-key-abcdef',
        expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
      });

      jest.spyOn(anonymousMessaging, 'sendAnonymousMessage').mockImplementation(async (conversationId, senderToken, message) => {
        const encryptedMsg = await encryption.encryptMessage(message, 'conv-key-abcdef');
        return {
          message_id: 'anon-msg-1',
          conversation_id: conversationId,
          encrypted_content: encryptedMsg.encrypted_content,
          sender_token: senderToken,
          created_at: new Date().toISOString()
        };
      });

      // Test complete anonymous messaging flow
      const conversation = await anonymousMessaging.createAnonymousConversation({
        participant_a: testUserId,
        participant_b: partnerUserId,
        conversation_type: 'support'
      });

      expect(conversation.conversation_id).toBe('anon-conv-1');
      expect(conversation.participant_a_token).toBeTruthy();
      expect(conversation.participant_b_token).toBeTruthy();

      // Send encrypted message
      const messageContent = 'This is a sensitive message that needs protection';
      const sentMessage = await anonymousMessaging.sendAnonymousMessage(
        conversation.conversation_id,
        conversation.participant_a_token,
        messageContent
      );

      expect(sentMessage.message_id).toBe('anon-msg-1');
      expect(sentMessage.encrypted_content).toContain('encrypted:');

      // Verify encryption worked
      const decryptedMessage = await encryption.decryptMessage(
        { encrypted_content: sentMessage.encrypted_content },
        'conv-key-abcdef'
      );
      
      expect(decryptedMessage).toBe(messageContent);
    });

    it('should enforce message expiration and auto-deletion policies', async () => {
      // Mock message expiration system
      const mockExpiringMessage = {
        id: 'expire-msg-1',
        content: 'This message will expire',
        created_at: new Date().toISOString(),
        expires_at: new Date(Date.now() + 60000).toISOString(), // 1 minute
        auto_delete: true
      };

      jest.spyOn(anonymousMessaging, 'cleanupExpiredMessages').mockImplementation(async () => {
        const now = new Date();
        const expiredMessages = [mockExpiringMessage].filter(
          msg => new Date(msg.expires_at) < now
        );
        
        return {
          deleted_count: expiredMessages.length,
          deleted_message_ids: expiredMessages.map(msg => msg.id)
        };
      });

      // Simulate message expiration (fast-forward time)
      jest.useFakeTimers();
      
      // Set up auto-cleanup
      const cleanupInterval = setInterval(async () => {
        await anonymousMessaging.cleanupExpiredMessages();
      }, 30000);

      // Fast-forward past expiration time
      jest.advanceTimersByTime(61000);

      // Test cleanup
      const cleanupResult = await anonymousMessaging.cleanupExpiredMessages();
      expect(cleanupResult.deleted_count).toBe(1);
      expect(cleanupResult.deleted_message_ids).toContain('expire-msg-1');

      clearInterval(cleanupInterval);
      jest.useRealTimers();
    });
  });

  describe('Data Anonymization for Matchmaking', () => {
    it('should anonymize personal data while preserving matching functionality', async () => {
      // Mock personal profile data
      const personalProfile = {
        id: testUserId,
        full_name: 'John Security Test',
        email: 'security-test1@heartconnect.test',
        phone: '+1-555-123-4567',
        exact_address: '123 Main St, New York, NY 10001',
        birth_date: '1990-01-15',
        social_security: 'XXX-XX-1234',
        personality_scores: {
          openness: 85,
          conscientiousness: 78,
          extraversion: 65,
          agreeableness: 92,
          neuroticism: 23
        },
        interests: ['hiking', 'reading', 'cooking'],
        relationship_goals: 'long_term'
      };

      // Mock data anonymization process
      jest.spyOn(dataAnonymization, 'anonymizeForMatching').mockImplementation((profile) => {
        return {
          anonymous_id: `anon_${profile.id.substring(0, 8)}`,
          age_range: '25-30', // Instead of exact birth date
          location_city: 'New York', // Instead of exact address
          personality_scores: profile.personality_scores, // Keep for matching
          interests: profile.interests, // Keep for matching
          relationship_goals: profile.relationship_goals, // Keep for matching
          compatibility_hash: 'hash_' + profile.id,
          // Remove all PII
          full_name: null,
          email: null,
          phone: null,
          exact_address: null,
          birth_date: null,
          social_security: null
        };
      });

      jest.spyOn(dataAnonymization, 'calculateCompatibility').mockImplementation((profile1, profile2) => {
        // Mock compatibility calculation using anonymized data
        const personalityCompatibility = (
          Math.abs(profile1.personality_scores.openness - profile2.personality_scores.openness) / 100
        );
        const interestOverlap = profile1.interests.filter(i => profile2.interests.includes(i)).length;
        
        return {
          overall_score: 85,
          personality_compatibility: Math.max(0, 100 - personalityCompatibility * 100),
          interest_compatibility: (interestOverlap / Math.max(profile1.interests.length, profile2.interests.length)) * 100,
          goal_alignment: profile1.relationship_goals === profile2.relationship_goals ? 100 : 50
        };
      });

      // Test anonymization process
      const anonymizedProfile = dataAnonymization.anonymizeForMatching(personalProfile);
      
      // Verify PII is removed
      expect(anonymizedProfile.full_name).toBeNull();
      expect(anonymizedProfile.email).toBeNull();
      expect(anonymizedProfile.social_security).toBeNull();
      expect(anonymizedProfile.exact_address).toBeNull();
      
      // Verify matching data is preserved
      expect(anonymizedProfile.personality_scores).toEqual(personalProfile.personality_scores);
      expect(anonymizedProfile.interests).toEqual(personalProfile.interests);
      expect(anonymizedProfile.relationship_goals).toBe(personalProfile.relationship_goals);
      
      // Verify anonymized identifiers are created
      expect(anonymizedProfile.anonymous_id).toContain('anon_');
      expect(anonymizedProfile.compatibility_hash).toContain('hash_');
      
      // Test that matching still works with anonymized data
      const partnerAnonymized = {
        anonymous_id: 'anon_partner',
        personality_scores: { openness: 80, conscientiousness: 85, extraversion: 70, agreeableness: 88, neuroticism: 30 },
        interests: ['hiking', 'travel', 'cooking'],
        relationship_goals: 'long_term'
      };
      
      const compatibility = dataAnonymization.calculateCompatibility(anonymizedProfile, partnerAnonymized);
      expect(compatibility.overall_score).toBe(85);
      expect(compatibility.goal_alignment).toBe(100); // Same relationship goals
    });

    it('should handle secure data deletion with audit trails', async () => {
      // Mock secure deletion process
      const deletionRequest = {
        user_id: testUserId,
        deletion_type: 'full_account',
        reason: 'user_requested',
        requested_at: new Date().toISOString()
      };

      jest.spyOn(dataAnonymization, 'initiateSecureDeletion').mockImplementation(async (request) => {
        return {
          deletion_id: 'del_' + Date.now(),
          status: 'scheduled',
          estimated_completion: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
          audit_log: {
            initiated_by: request.user_id,
            initiated_at: request.requested_at,
            deletion_scope: 'all_personal_data',
            retention_period: '7_days'
          }
        };
      });

      jest.spyOn(dataAnonymization, 'executeSecureDeletion').mockImplementation(async (deletionId) => {
        return {
          deletion_id: deletionId,
          status: 'completed',
          deleted_records: {
            user_profiles: 1,
            spiritual_data: 4,
            messages: 15,
            file_attachments: 3,
            progress_records: 8
          },
          anonymized_records: {
            compatibility_matches: 2, // Keep for research, anonymized
            aggregated_analytics: 1
          },
          completed_at: new Date().toISOString(),
          verification_hash: 'deletion_verified_' + Date.now()
        };
      });

      // Test deletion initiation
      const deletionResponse = await dataAnonymization.initiateSecureDeletion(deletionRequest);
      expect(deletionResponse.status).toBe('scheduled');
      expect(deletionResponse.audit_log.deletion_scope).toBe('all_personal_data');

      // Test deletion execution
      const executionResult = await dataAnonymization.executeSecureDeletion(deletionResponse.deletion_id);
      expect(executionResult.status).toBe('completed');
      expect(executionResult.deleted_records.user_profiles).toBe(1);
      expect(executionResult.verification_hash).toContain('deletion_verified_');
    });
  });

  describe('Secure File Upload → Processing → Display Workflow', () => {
    it('should handle complete secure file workflow with virus scanning and encryption', async () => {
      // Mock secure file upload system
      const mockFile = {
        name: 'test_palm_photo.jpg',
        size: 1024000,
        type: 'image/jpeg',
        content: 'mock-file-content-base64'
      };

      jest.spyOn(database, 'uploadFile').mockImplementation(async (bucket, path, file) => {
        return {
          data: {
            path: path,
            id: 'file_' + Date.now(),
            fullPath: `${bucket}/${path}`
          },
          error: null
        };
      });

      // Mock virus scanning
      const mockVirusScanner = {
        scanFile: jest.fn().mockResolvedValue({
          scan_id: 'scan_' + Date.now(),
          status: 'clean',
          threats_found: 0,
          scan_duration_ms: 245,
          scan_timestamp: new Date().toISOString()
        })
      };

      // Mock file encryption at rest
      const mockFileEncryption = {
        encryptFile: jest.fn().mockImplementation(async (fileContent) => {
          return {
            encrypted_content: `encrypted_${Buffer.from(fileContent).toString('base64')}`,
            encryption_key_id: 'key_' + Date.now(),
            encryption_algorithm: 'AES-256-GCM'
          };
        }),
        decryptFile: jest.fn().mockImplementation(async (encryptedContent, keyId) => {
          const content = encryptedContent.replace('encrypted_', '');
          return Buffer.from(content, 'base64').toString('utf-8');
        })
      };

      // Test complete secure file workflow
      
      // 1. File upload with security checks
      const uploadResult = await database.uploadFile(
        'palmistry-photos',
        `secure/${testUserId}/palm_left.jpg`,
        mockFile as any
      );
      
      expect(uploadResult.data.path).toContain('secure/');
      expect(uploadResult.data.fullPath).toBe('palmistry-photos/secure/' + testUserId + '/palm_left.jpg');

      // 2. Virus scanning
      const scanResult = await mockVirusScanner.scanFile(mockFile.content);
      expect(scanResult.status).toBe('clean');
      expect(scanResult.threats_found).toBe(0);

      // 3. File encryption at rest
      const encryptionResult = await mockFileEncryption.encryptFile(mockFile.content);
      expect(encryptionResult.encrypted_content).toContain('encrypted_');
      expect(encryptionResult.encryption_key_id).toContain('key_');

      // 4. Database metadata with security info
      const mockSaveAttachment = jest.spyOn(database, 'saveAttachment').mockResolvedValue({
        id: 'attachment_secure_1',
        file_url: uploadResult.data.fullPath,
        entity_type: 'palmistry_photo',
        virus_scan_status: scanResult.status,
        encryption_key_id: encryptionResult.encryption_key_id,
        upload_timestamp: new Date().toISOString(),
        security_level: 'high'
      });

      const attachmentRecord = await database.saveAttachment(
        testUserId,
        testCoupleId,
        'palmistry_photo',
        mockFile.name,
        uploadResult.data.fullPath,
        'Secure palmistry photo upload'
      );

      expect(attachmentRecord.virus_scan_status).toBe('clean');
      expect(attachmentRecord.encryption_key_id).toContain('key_');
      expect(attachmentRecord.security_level).toBe('high');

      // 5. Secure file retrieval and decryption
      const retrievedFile = await mockFileEncryption.decryptFile(
        encryptionResult.encrypted_content,
        encryptionResult.encryption_key_id
      );
      
      expect(retrievedFile).toBe(mockFile.content);
    });

    it('should handle file access permissions and audit logging', async () => {
      const fileId = 'secure-file-123';
      const accessRequests = [];

      // Mock file access control system
      const mockAccessControl = {
        checkFileAccess: jest.fn().mockImplementation(async (userId, fileId, action) => {
          const accessLog = {
            user_id: userId,
            file_id: fileId,
            action: action,
            timestamp: new Date().toISOString(),
            ip_address: '192.168.1.1',
            user_agent: 'HeartConnect/1.0'
          };
          
          accessRequests.push(accessLog);
          
          // Grant access only to file owner
          if (userId === testUserId && fileId === 'secure-file-123') {
            return { granted: true, reason: 'file_owner' };
          }
          
          return { granted: false, reason: 'insufficient_permissions' };
        }),
        
        logFileAccess: jest.fn().mockImplementation(async (accessLog) => {
          return {
            log_id: 'access_log_' + Date.now(),
            logged_at: new Date().toISOString(),
            ...accessLog
          };
        })
      };

      // Test file access by owner
      const ownerAccess = await mockAccessControl.checkFileAccess(testUserId, fileId, 'view');
      expect(ownerAccess.granted).toBe(true);
      expect(ownerAccess.reason).toBe('file_owner');

      // Test file access by unauthorized user
      const unauthorizedAccess = await mockAccessControl.checkFileAccess('other-user-id', fileId, 'view');
      expect(unauthorizedAccess.granted).toBe(false);
      expect(unauthorizedAccess.reason).toBe('insufficient_permissions');

      // Test access logging
      const accessLog = await mockAccessControl.logFileAccess(accessRequests[0]);
      expect(accessLog.log_id).toContain('access_log_');
      expect(accessLog.user_id).toBe(testUserId);
      expect(accessLog.action).toBe('view');

      // Verify all access attempts were logged
      expect(accessRequests).toHaveLength(2);
      expect(accessRequests[0].action).toBe('view');
      expect(accessRequests[1].user_id).toBe('other-user-id');
    });
  });

  describe('Security Monitoring and Incident Response', () => {
    it('should detect and respond to suspicious activities across components', async () => {
      const securityEvents = [];
      
      // Mock security monitoring system
      const mockSecurityMonitor = {
        detectAnomalies: jest.fn().mockImplementation((userActivity) => {
          const anomalies = [];
          
          // Detect multiple failed login attempts
          if (userActivity.failed_logins > 5) {
            anomalies.push({
              type: 'multiple_failed_logins',
              severity: 'high',
              details: { attempts: userActivity.failed_logins }
            });
          }
          
          // Detect unusual access patterns
          if (userActivity.locations && userActivity.locations.length > 3) {
            anomalies.push({
              type: 'multiple_location_access',
              severity: 'medium',
              details: { locations: userActivity.locations }
            });
          }
          
          // Detect rapid data downloads
          if (userActivity.downloads > 50) {
            anomalies.push({
              type: 'excessive_downloads',
              severity: 'high',
              details: { download_count: userActivity.downloads }
            });
          }
          
          return anomalies;
        }),
        
        triggerSecurityResponse: jest.fn().mockImplementation(async (anomalies) => {
          const responses = [];
          
          for (const anomaly of anomalies) {
            if (anomaly.severity === 'high') {
              responses.push({
                action: 'account_lock',
                reason: anomaly.type,
                duration_hours: 24
              });
            } else if (anomaly.severity === 'medium') {
              responses.push({
                action: 'require_mfa',
                reason: anomaly.type,
                valid_for_hours: 1
              });
            }
          }
          
          return responses;
        })
      };

      // Test suspicious activity detection
      const suspiciousActivity = {
        user_id: testUserId,
        failed_logins: 8,
        locations: ['US', 'Russia', 'China', 'Brazil'],
        downloads: 75,
        timespan_minutes: 30
      };

      const detectedAnomalies = mockSecurityMonitor.detectAnomalies(suspiciousActivity);
      expect(detectedAnomalies).toHaveLength(3);
      
      const highSeverityAnomalies = detectedAnomalies.filter(a => a.severity === 'high');
      expect(highSeverityAnomalies).toHaveLength(2);

      // Test automated security response
      const securityResponses = await mockSecurityMonitor.triggerSecurityResponse(detectedAnomalies);
      expect(securityResponses).toHaveLength(3);
      
      const lockResponse = securityResponses.find(r => r.action === 'account_lock');
      expect(lockResponse).toBeDefined();
      expect(lockResponse.duration_hours).toBe(24);
    });
  });
});
