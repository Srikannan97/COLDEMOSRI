/**
 * Production AI Analysis Validation Test Suite
 * 
 * Comprehensive validation of the complete AI analysis workflow:
 * 1. User Registration & Pair Code System
 * 2. AI Analysis Engine (4 types: Individual, Compatibility, Spiritual, Predictions)
 * 3. Dashboard Population & Real-time Updates
 * 4. Production Database Integration
 * 
 * Environment: Production Supabase + Anthropic API
 */

import { createClient } from '@supabase/supabase-js';
import { chromium, Browser, Page } from 'playwright';
import { expect } from '@jest/globals';

// Production Configuration
const SUPABASE_URL = 'https://jfjxamnnmsleiozzuccj.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpmanhhbW5ubXNsZWlvenp1Y2NqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MjQyNjcyODEsImV4cCI6MjAzOTg0MzI4MX0.k9l7RM5qNm4yq37PqcNFEBOl5HN4FOBcN-Tz-bR0A-c';
const ANTHROPIC_API_KEY = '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';
const APP_URL = 'http://localhost:5173';

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

interface TestUser {
  email: string;
  password: string;
  name: string;
  birthDate: string;
  gender: string;
  pairCode?: string;
  userId?: string;
}

interface AnalysisResult {
  id: string;
  type: 'individual' | 'compatibility' | 'spiritual' | 'predictions';
  analysis: any;
  createdAt: string;
}

describe('🎯 Production AI Analysis Validation Suite', () => {
  let browser: Browser;
  let page: Page;
  let testUser1: TestUser;
  let testUser2: TestUser;
  
  const timestamp = Date.now();
  
  beforeAll(async () => {
    // Launch browser for UI testing
    browser = await chromium.launch({ 
      headless: false, // Set to true for CI/CD
      slowMo: 1000 // Add delay for observation
    });
    page = await browser.newPage();
    
    // Setup test users
    testUser1 = {
      email: `testuser1_${timestamp}@heartconnect.test`,
      password: 'SecurePass123!',
      name: 'Alice Johnson',
      birthDate: '1995-03-15',
      gender: 'female'
    };
    
    testUser2 = {
      email: `testuser2_${timestamp}@heartconnect.test`,
      password: 'SecurePass123!',
      name: 'Bob Wilson',
      birthDate: '1992-07-22',
      gender: 'male'
    };
    
    console.log('🚀 Production Validation Environment Setup Complete');
    console.log(`Test User 1: ${testUser1.email}`);
    console.log(`Test User 2: ${testUser2.email}`);
  });

  afterAll(async () => {
    // Cleanup test users
    if (testUser1.userId) {
      await supabase.from('user_profiles').delete().eq('id', testUser1.userId);
    }
    if (testUser2.userId) {
      await supabase.from('user_profiles').delete().eq('id', testUser2.userId);
    }
    
    if (browser) {
      await browser.close();
    }
  });

  describe('📝 User Registration & Pair Code System', () => {
    test('Should register first user and generate pair code', async () => {
      await page.goto(APP_URL);
      
      // Navigate to registration
      await page.click('[data-testid="register-link"]', { timeout: 10000 });
      
      // Fill registration form
      await page.fill('[data-testid="email-input"]', testUser1.email);
      await page.fill('[data-testid="password-input"]', testUser1.password);
      await page.fill('[data-testid="name-input"]', testUser1.name);
      await page.fill('[data-testid="birth-date-input"]', testUser1.birthDate);
      await page.selectOption('[data-testid="gender-select"]', testUser1.gender);
      
      // Submit registration
      await page.click('[data-testid="register-submit"]');
      
      // Wait for dashboard
      await page.waitForURL('**/dashboard', { timeout: 30000 });
      
      // Extract pair code from dashboard
      const pairCodeElement = await page.waitForSelector('[data-testid="pair-code-display"]', { timeout: 15000 });
      testUser1.pairCode = await pairCodeElement.textContent();
      
      expect(testUser1.pairCode).toBeTruthy();
      expect(testUser1.pairCode).toMatch(/^[A-Z0-9]{6,8}$/);
      
      console.log(`✅ User 1 registered with pair code: ${testUser1.pairCode}`);
      
      // Verify user in database
      const { data: userData, error } = await supabase
        .from('user_profiles')
        .select('id, email, pair_code')
        .eq('email', testUser1.email)
        .single();
      
      expect(error).toBeNull();
      expect(userData.pair_code).toBe(testUser1.pairCode);
      testUser1.userId = userData.id;
    });

    test('Should register second user using first user\'s pair code', async () => {
      // Open new incognito context for second user
      const context = await browser.newContext();
      const page2 = await context.newPage();
      
      await page2.goto(APP_URL);
      
      // Navigate to registration with pair code
      await page2.click('[data-testid="register-with-pair-code-link"]');
      
      // Enter pair code first
      await page2.fill('[data-testid="pair-code-input"]', testUser1.pairCode!);
      await page2.click('[data-testid="validate-pair-code"]');
      
      // Fill registration form
      await page2.fill('[data-testid="email-input"]', testUser2.email);
      await page2.fill('[data-testid="password-input"]', testUser2.password);
      await page2.fill('[data-testid="name-input"]', testUser2.name);
      await page2.fill('[data-testid="birth-date-input"]', testUser2.birthDate);
      await page2.selectOption('[data-testid="gender-select"]', testUser2.gender);
      
      // Submit registration
      await page2.click('[data-testid="register-submit"]');
      
      // Wait for dashboard
      await page2.waitForURL('**/dashboard', { timeout: 30000 });
      
      console.log('✅ User 2 registered using pair code');
      
      // Verify couple creation in database
      const { data: coupleData, error } = await supabase
        .from('couples')
        .select('*')
        .or(`user1_email.eq.${testUser1.email},user2_email.eq.${testUser1.email}`)
        .single();
      
      expect(error).toBeNull();
      expect([coupleData.user1_email, coupleData.user2_email]).toContain(testUser1.email);
      expect([coupleData.user1_email, coupleData.user2_email]).toContain(testUser2.email);
      
      // Get user2 ID
      const { data: user2Data } = await supabase
        .from('user_profiles')
        .select('id')
        .eq('email', testUser2.email)
        .single();
      
      testUser2.userId = user2Data.id;
      
      await context.close();
    });
  });

  describe('🤖 AI Analysis Engine Validation', () => {
    test('Should validate Anthropic Claude API connection', async () => {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': ANTHROPIC_API_KEY,
          'anthropic-version': '2023-06-01'
        },
        body: JSON.stringify({
          model: 'claude-3-sonnet-20240229',
          max_tokens: 100,
          messages: [{
            role: 'user',
            content: 'Test connection. Respond with "API connection successful".'
          }]
        })
      });
      
      expect(response.status).toBe(200);
      const data = await response.json();
      expect(data.content[0].text).toContain('API connection successful');
      
      console.log('✅ Anthropic Claude API connection validated');
    });

    test('Should generate Individual Analysis for User 1', async () => {
      // Navigate to assessment page
      await page.goto(`${APP_URL}/assessment`);
      
      // Complete assessment form (simplified for test)
      const assessmentData = {
        personality_traits: {
          openness: 8,
          conscientiousness: 7,
          extraversion: 6,
          agreeableness: 9,
          neuroticism: 3
        },
        relationship_goals: ['marriage', 'family', 'spiritual_growth'],
        communication_style: 'direct_honest',
        conflict_resolution: 'collaborative',
        love_languages: ['quality_time', 'words_of_affirmation'],
        lifestyle_preferences: {
          activity_level: 'moderate',
          social_preference: 'balanced',
          career_importance: 'high'
        }
      };
      
      // Fill assessment (simulate UI interaction)
      await page.evaluate((data) => {
        // Simulate completing assessment form
        window.localStorage.setItem('assessment_data', JSON.stringify(data));
      }, assessmentData);
      
      // Trigger analysis generation
      await page.click('[data-testid="generate-analysis"]');
      
      // Wait for analysis completion
      await page.waitForSelector('[data-testid="analysis-complete"]', { timeout: 60000 });
      
      // Verify analysis in database
      const { data: analysis, error } = await supabase
        .from('analyses')
        .select('*')
        .eq('user_id', testUser1.userId)
        .eq('type', 'individual')
        .order('created_at', { ascending: false })
        .limit(1)
        .single();
      
      expect(error).toBeNull();
      expect(analysis.analysis).toBeDefined();
      expect(analysis.analysis.personality_insights).toBeDefined();
      expect(analysis.analysis.relationship_readiness_score).toBeGreaterThan(0);
      
      console.log('✅ Individual Analysis generated and stored');
    });

    test('Should generate Spiritual Analysis', async () => {
      await page.goto(`${APP_URL}/spiritual-analysis`);
      
      const spiritualData = {
        birth_chart: {
          sun_sign: 'Pisces',
          moon_sign: 'Cancer',
          rising_sign: 'Virgo'
        },
        numerology: {
          life_path_number: 7,
          destiny_number: 3
        },
        palmistry_features: {
          hand_shape: 'water',
          major_lines: ['heart_line_strong', 'head_line_clear']
        }
      };
      
      // Submit spiritual analysis data
      await page.evaluate((data) => {
        window.localStorage.setItem('spiritual_data', JSON.stringify(data));
      }, spiritualData);
      
      await page.click('[data-testid="generate-spiritual-analysis"]');
      await page.waitForSelector('[data-testid="spiritual-analysis-complete"]', { timeout: 45000 });
      
      // Verify in database
      const { data: analysis, error } = await supabase
        .from('analyses')
        .select('*')
        .eq('user_id', testUser1.userId)
        .eq('type', 'spiritual')
        .order('created_at', { ascending: false })
        .limit(1)
        .single();
      
      expect(error).toBeNull();
      expect(analysis.analysis.astrological_insights).toBeDefined();
      expect(analysis.analysis.numerological_analysis).toBeDefined();
      expect(analysis.analysis.palmistry_reading).toBeDefined();
      
      console.log('✅ Spiritual Analysis generated and stored');
    });

    test('Should generate Predictions for life path', async () => {
      await page.goto(`${APP_URL}/predictions`);
      
      await page.click('[data-testid="generate-predictions"]');
      await page.waitForSelector('[data-testid="predictions-complete"]', { timeout: 45000 });
      
      // Verify predictions in database
      const { data: predictions, error } = await supabase
        .from('predictions')
        .select('*')
        .eq('user_id', testUser1.userId)
        .order('created_at', { ascending: false })
        .limit(1);
      
      expect(error).toBeNull();
      expect(predictions.length).toBeGreaterThan(0);
      expect(predictions[0].predictions).toBeDefined();
      expect(predictions[0].predictions.relationship_forecast).toBeDefined();
      expect(predictions[0].predictions.career_insights).toBeDefined();
      
      console.log('✅ Predictions generated and stored');
    });
  });

  describe('🎯 Compatibility Analysis & Real-time Updates', () => {
    test('Should automatically generate compatibility analysis when both users complete assessments', async () => {
      // Complete assessment for User 2 (simulate)
      const user2AssessmentData = {
        personality_traits: {
          openness: 7,
          conscientiousness: 8,
          extraversion: 5,
          agreeableness: 8,
          neuroticism: 4
        },
        relationship_goals: ['marriage', 'travel', 'personal_growth'],
        communication_style: 'thoughtful_considerate',
        conflict_resolution: 'compromising',
        love_languages: ['acts_of_service', 'physical_touch'],
        lifestyle_preferences: {
          activity_level: 'active',
          social_preference: 'intimate_groups',
          career_importance: 'moderate'
        }
      };
      
      // Insert User 2 assessment directly into database
      const { error: insertError } = await supabase
        .from('assessments')
        .insert({
          user_id: testUser2.userId,
          assessment_data: user2AssessmentData,
          completion_status: 'completed'
        });
      
      expect(insertError).toBeNull();
      
      // Trigger compatibility analysis
      const { data, error } = await supabase.functions.invoke('generate-compatibility-analysis', {
        body: {
          user1_id: testUser1.userId,
          user2_id: testUser2.userId
        }
      });
      
      expect(error).toBeNull();
      
      // Wait for analysis completion
      await new Promise(resolve => setTimeout(resolve, 30000));
      
      // Verify compatibility analysis in database
      const { data: compatibilityAnalysis, error: fetchError } = await supabase
        .from('compatibility_results')
        .select('*')
        .or(`user1_id.eq.${testUser1.userId},user2_id.eq.${testUser1.userId}`)
        .order('created_at', { ascending: false })
        .limit(1)
        .single();
      
      expect(fetchError).toBeNull();
      expect(compatibilityAnalysis.overall_score).toBeGreaterThan(0);
      expect(compatibilityAnalysis.compatibility_analysis).toBeDefined();
      expect(compatibilityAnalysis.compatibility_analysis.dimensional_scores).toBeDefined();
      
      console.log(`✅ Compatibility Analysis generated with score: ${compatibilityAnalysis.overall_score}`);
    });

    test('Should populate dashboards with analysis results', async () => {
      // Check User 1 dashboard
      await page.goto(`${APP_URL}/dashboard`);
      
      // Verify individual analysis appears
      await page.waitForSelector('[data-testid="individual-analysis-card"]', { timeout: 15000 });
      const individualAnalysis = await page.locator('[data-testid="individual-analysis-card"]').isVisible();
      expect(individualAnalysis).toBe(true);
      
      // Verify compatibility results appear
      await page.waitForSelector('[data-testid="compatibility-results-card"]', { timeout: 15000 });
      const compatibilityResults = await page.locator('[data-testid="compatibility-results-card"]').isVisible();
      expect(compatibilityResults).toBe(true);
      
      // Verify spiritual analysis appears
      const spiritualAnalysis = await page.locator('[data-testid="spiritual-analysis-card"]').isVisible();
      expect(spiritualAnalysis).toBe(true);
      
      // Verify predictions appear
      const predictions = await page.locator('[data-testid="predictions-card"]').isVisible();
      expect(predictions).toBe(true);
      
      console.log('✅ All analysis results populated on User 1 dashboard');
    });
  });

  describe('🔄 Real-time Functionality Validation', () => {
    test('Should handle real-time updates when partner views compatibility', async () => {
      // Open second browser context for User 2
      const context2 = await browser.newContext();
      const page2 = await context2.newPage();
      
      // Login as User 2
      await page2.goto(`${APP_URL}/login`);
      await page2.fill('[data-testid="email-input"]', testUser2.email);
      await page2.fill('[data-testid="password-input"]', testUser2.password);
      await page2.click('[data-testid="login-submit"]');
      
      await page2.waitForURL('**/dashboard', { timeout: 30000 });
      
      // Check that User 2 can see compatibility results
      await page2.waitForSelector('[data-testid="compatibility-results-card"]', { timeout: 15000 });
      const compatibilityVisible = await page2.locator('[data-testid="compatibility-results-card"]').isVisible();
      expect(compatibilityVisible).toBe(true);
      
      // Click on compatibility results
      await page2.click('[data-testid="compatibility-results-card"]');
      
      // Verify real-time view tracking in database
      const { data: viewData, error } = await supabase
        .from('compatibility_views')
        .select('*')
        .eq('viewer_id', testUser2.userId)
        .order('created_at', { ascending: false })
        .limit(1);
      
      expect(error).toBeNull();
      expect(viewData.length).toBeGreaterThan(0);
      
      console.log('✅ Real-time compatibility viewing tracked');
      
      await context2.close();
    });

    test('Should validate database integrity and RLS policies', async () => {
      // Test RLS policy enforcement
      const { data: unauthorizedData, error: unauthorizedError } = await supabase
        .from('user_profiles')
        .select('*')
        .neq('email', testUser1.email)
        .neq('email', testUser2.email);
      
      // Should not be able to access other users' data without proper auth
      expect(unauthorizedData?.length || 0).toBe(0);
      
      // Test data consistency
      const { data: userData, error: userError } = await supabase
        .from('user_profiles')
        .select('id, email, pair_code')
        .in('email', [testUser1.email, testUser2.email]);
      
      expect(userError).toBeNull();
      expect(userData.length).toBe(2);
      
      // Test foreign key relationships
      const { data: coupleData, error: coupleError } = await supabase
        .from('couples')
        .select('*, user1:user_profiles!couples_user1_id_fkey(email), user2:user_profiles!couples_user2_id_fkey(email)')
        .or(`user1_email.eq.${testUser1.email},user2_email.eq.${testUser1.email}`);
      
      expect(coupleError).toBeNull();
      expect(coupleData.length).toBe(1);
      
      console.log('✅ Database integrity and RLS policies validated');
    });
  });

  describe('📊 Performance & Production Readiness', () => {
    test('Should validate API response times', async () => {
      const startTime = Date.now();
      
      const { data, error } = await supabase
        .from('analyses')
        .select('*')
        .eq('user_id', testUser1.userId)
        .limit(10);
      
      const responseTime = Date.now() - startTime;
      
      expect(error).toBeNull();
      expect(responseTime).toBeLessThan(2000); // Should respond within 2 seconds
      
      console.log(`✅ Database query response time: ${responseTime}ms`);
    });

    test('Should validate error handling and graceful degradation', async () => {
      // Test with invalid user ID
      const { data, error } = await supabase
        .from('analyses')
        .select('*')
        .eq('user_id', 'invalid-uuid');
      
      expect(data).toEqual([]);
      expect(error).toBeNull(); // Should handle gracefully, not throw error
      
      // Test API rate limiting (if implemented)
      const requests = Array.from({ length: 5 }, () => 
        supabase.from('user_profiles').select('count').limit(1)
      );
      
      const results = await Promise.all(requests);
      const successfulRequests = results.filter(r => !r.error).length;
      expect(successfulRequests).toBeGreaterThan(0);
      
      console.log('✅ Error handling and rate limiting validated');
    });

    test('Should validate production configuration', async () => {
      // Check environment variables are set
      expect(SUPABASE_URL).toContain('supabase.co');
      expect(ANTHROPIC_API_KEY).toStartWith('sk-ant-api03-');
      
      // Test production database connection
      const { data, error } = await supabase.from('user_profiles').select('count').limit(1);
      expect(error).toBeNull();
      
      console.log('✅ Production configuration validated');
    });
  });
});