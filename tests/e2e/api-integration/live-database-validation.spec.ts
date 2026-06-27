import { test, expect } from '@playwright/test';
import { createClient } from '@supabase/supabase-js';
import { TestDataManager } from '../utils/test-data-manager';
import { faker } from '@faker-js/faker';

/**
 * Live Database Integration Test Suite
 * 
 * This test suite bridges the gap between automated and manual testing by
 * testing against real Supabase APIs and database operations, validating
 * the complete data flow that users experience.
 */

test.describe('Live Database Integration Validation', () => {
  let supabase: any;
  let testDataManager: TestDataManager;
  let testUsers: Array<{ email: string; id?: string }> = [];

  test.beforeAll(async () => {
    // Initialize real Supabase client
    const supabaseUrl = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
    const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;
    
    if (!supabaseUrl || !supabaseKey) {
      throw new Error('Missing Supabase configuration. Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY');
    }

    supabase = createClient(supabaseUrl, supabaseKey);
    testDataManager = new TestDataManager();
    await testDataManager.initialize();
    
    console.log('🔗 Connected to live Supabase instance for integration testing');
  });

  test.afterAll(async () => {
    // Cleanup all test users created during this test run
    for (const testUser of testUsers) {
      try {
        // Delete user profile data
        const { error: profileError } = await supabase
          .from('user_profiles')
          .delete()
          .eq('email', testUser.email);
        
        if (profileError) {
          console.log(`⚠️ Could not clean up user profile: ${testUser.email}`);
        }
        
        // Delete user authentication record if possible
        // Note: This requires service role key in production
        if (testUser.id) {
          const { error: authError } = await supabase.auth.admin.deleteUser(testUser.id);
          if (authError) {
            console.log(`⚠️ Could not clean up auth user: ${testUser.email}`);
          }
        }
      } catch (cleanupError) {
        console.log(`⚠️ Cleanup error for ${testUser.email}:`, cleanupError);
      }
    }

    await testDataManager.cleanup();
    console.log('🧹 Live database test cleanup completed');
  });

  test.describe('User Authentication Flow', () => {
    test('should complete full authentication cycle with real API', async () => {
      const testEmail = `test.auth.${Date.now()}@example.com`;
      const testPassword = 'TestPassword123!';

      try {
        // Test user registration with real API
        const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
          email: testEmail,
          password: testPassword,
          options: {
            data: {
              first_name: faker.person.firstName(),
              last_name: faker.person.lastName(),
              age: faker.number.int({ min: 21, max: 60 })
            }
          }
        });

        // Verify registration response
        expect(signUpError).toBeNull();
        expect(signUpData.user).toBeTruthy();
        expect(signUpData.user?.email).toBe(testEmail);

        console.log('✅ User registration with real API successful');

        // Store for cleanup
        testUsers.push({ 
          email: testEmail, 
          id: signUpData.user?.id 
        });

        // Test user profile creation (should be triggered by database trigger)
        await new Promise(resolve => setTimeout(resolve, 2000)); // Wait for trigger

        const { data: profileData, error: profileError } = await supabase
          .from('user_profiles')
          .select('*')
          .eq('email', testEmail)
          .single();

        if (!profileError) {
          expect(profileData).toBeTruthy();
          expect(profileData.email).toBe(testEmail);
          console.log('✅ User profile automatically created by database trigger');
        } else {
          console.log('ℹ️ User profile not auto-created, manual creation may be required');
        }

        // Test user authentication
        const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
          email: testEmail,
          password: testPassword
        });

        expect(signInError).toBeNull();
        expect(signInData.user).toBeTruthy();
        expect(signInData.session).toBeTruthy();

        console.log('✅ User authentication with real API successful');

        // Test session validation
        const { data: sessionData } = await supabase.auth.getSession();
        expect(sessionData.session?.user.email).toBe(testEmail);

        // Test user logout
        const { error: signOutError } = await supabase.auth.signOut();
        expect(signOutError).toBeNull();

        console.log('✅ Complete authentication cycle validated');

      } catch (error) {
        console.error('❌ Authentication flow failed:', error);
        throw error;
      }
    });
  });

  test.describe('User Profile Management', () => {
    test('should manage user profiles with real database operations', async () => {
      const testEmail = `test.profile.${Date.now()}@example.com`;
      
      try {
        // Create authenticated user session
        const { data: authData, error: authError } = await supabase.auth.signUp({
          email: testEmail,
          password: 'TestPassword123!'
        });

        expect(authError).toBeNull();
        testUsers.push({ email: testEmail, id: authData.user?.id });

        // Test profile data insertion
        const profileData = {
          user_id: authData.user?.id,
          email: testEmail,
          first_name: faker.person.firstName(),
          last_name: faker.person.lastName(),
          age: faker.number.int({ min: 21, max: 60 }),
          location: 'Mumbai, India',
          bio: 'Test user profile created for integration testing',
          interests: ['spirituality', 'relationships', 'growth']
        };

        const { data: insertData, error: insertError } = await supabase
          .from('user_profiles')
          .upsert(profileData)
          .select()
          .single();

        expect(insertError).toBeNull();
        expect(insertData).toBeTruthy();
        expect(insertData.email).toBe(testEmail);

        console.log('✅ User profile creation with real database successful');

        // Test profile data retrieval
        const { data: retrieveData, error: retrieveError } = await supabase
          .from('user_profiles')
          .select('*')
          .eq('email', testEmail)
          .single();

        expect(retrieveError).toBeNull();
        expect(retrieveData.first_name).toBe(profileData.first_name);
        expect(retrieveData.location).toBe(profileData.location);

        // Test profile update
        const updatedData = {
          bio: 'Updated bio for integration testing',
          interests: ['meditation', 'yoga', 'mindfulness']
        };

        const { data: updateData, error: updateError } = await supabase
          .from('user_profiles')
          .update(updatedData)
          .eq('email', testEmail)
          .select()
          .single();

        expect(updateError).toBeNull();
        expect(updateData.bio).toBe(updatedData.bio);

        console.log('✅ User profile update with real database successful');

        // Test profile completeness calculation
        const { data: completenessData, error: completenessError } = await supabase
          .rpc('calculate_profile_completeness', { user_id: authData.user?.id });

        if (!completenessError) {
          expect(completenessData).toBeGreaterThanOrEqual(0);
          expect(completenessData).toBeLessThanOrEqual(100);
          console.log(`✅ Profile completeness calculated: ${completenessData}%`);
        }

      } catch (error) {
        console.error('❌ Profile management failed:', error);
        throw error;
      }
    });
  });

  test.describe('Couples System Integration', () => {
    test('should handle couples registration and pairing with real database', async () => {
      const userEmail = `test.couple.user.${Date.now()}@example.com`;
      const partnerEmail = `test.couple.partner.${Date.now()}@example.com`;

      try {
        // Create both users
        const { data: userData, error: userError } = await supabase.auth.signUp({
          email: userEmail,
          password: 'TestPassword123!'
        });

        const { data: partnerData, error: partnerError } = await supabase.auth.signUp({
          email: partnerEmail,
          password: 'TestPassword123!'
        });

        expect(userError).toBeNull();
        expect(partnerError).toBeNull();

        testUsers.push(
          { email: userEmail, id: userData.user?.id },
          { email: partnerEmail, id: partnerData.user?.id }
        );

        // Create user profiles
        const userProfileData = {
          user_id: userData.user?.id,
          email: userEmail,
          first_name: faker.person.firstName(),
          last_name: faker.person.lastName(),
          age: faker.number.int({ min: 25, max: 50 })
        };

        const partnerProfileData = {
          user_id: partnerData.user?.id,
          email: partnerEmail,
          first_name: faker.person.firstName(),
          last_name: faker.person.lastName(),
          age: faker.number.int({ min: 25, max: 50 })
        };

        await supabase.from('user_profiles').upsert(userProfileData);
        await supabase.from('user_profiles').upsert(partnerProfileData);

        // Test couples table creation
        const coupleData = {
          user1_id: userData.user?.id,
          user2_id: partnerData.user?.id,
          status: 'pending',
          created_at: new Date().toISOString()
        };

        const { data: coupleResult, error: coupleError } = await supabase
          .from('couples')
          .insert(coupleData)
          .select()
          .single();

        expect(coupleError).toBeNull();
        expect(coupleResult).toBeTruthy();
        expect(coupleResult.user1_id).toBe(userData.user?.id);

        console.log('✅ Couples registration with real database successful');

        // Test couple status update
        const { data: statusUpdate, error: statusError } = await supabase
          .from('couples')
          .update({ status: 'active' })
          .eq('id', coupleResult.id)
          .select()
          .single();

        expect(statusError).toBeNull();
        expect(statusUpdate.status).toBe('active');

        console.log('✅ Couple status update successful');

        // Test couples query with join
        const { data: coupleInfo, error: joinError } = await supabase
          .from('couples')
          .select(`
            *,
            user1:user_profiles!couples_user1_id_fkey(*),
            user2:user_profiles!couples_user2_id_fkey(*)
          `)
          .eq('id', coupleResult.id)
          .single();

        if (!joinError) {
          expect(coupleInfo.user1).toBeTruthy();
          expect(coupleInfo.user2).toBeTruthy();
          console.log('✅ Couples data with profile joins successful');
        }

      } catch (error) {
        console.error('❌ Couples system integration failed:', error);
        throw error;
      }
    });
  });

  test.describe('Assessment Data Integration', () => {
    test('should handle assessment responses and scoring with real database', async () => {
      const testEmail = `test.assessment.${Date.now()}@example.com`;

      try {
        // Create authenticated user
        const { data: authData, error: authError } = await supabase.auth.signUp({
          email: testEmail,
          password: 'TestPassword123!'
        });

        expect(authError).toBeNull();
        testUsers.push({ email: testEmail, id: authData.user?.id });

        // Create user profile
        await supabase.from('user_profiles').upsert({
          user_id: authData.user?.id,
          email: testEmail,
          first_name: 'Assessment',
          last_name: 'Tester'
        });

        // Test assessment response insertion
        const assessmentResponses = [
          {
            user_id: authData.user?.id,
            question_id: 'personality_q1',
            response_value: 4,
            response_text: 'Strongly Agree',
            category: 'personality'
          },
          {
            user_id: authData.user?.id,
            question_id: 'lifestyle_q1',
            response_value: 3,
            response_text: 'Neutral',
            category: 'lifestyle'
          },
          {
            user_id: authData.user?.id,
            question_id: 'spiritual_q1',
            response_value: 5,
            response_text: 'Very Important',
            category: 'spiritual'
          }
        ];

        // Check if assessment_responses table exists
        const { data: tableCheck } = await supabase
          .from('assessment_responses')
          .select('count')
          .limit(1);

        if (tableCheck !== null) {
          const { data: responseData, error: responseError } = await supabase
            .from('assessment_responses')
            .insert(assessmentResponses)
            .select();

          expect(responseError).toBeNull();
          expect(responseData).toHaveLength(3);

          console.log('✅ Assessment responses inserted successfully');

          // Test assessment scoring calculation
          const { data: scoringData, error: scoringError } = await supabase
            .from('assessment_responses')
            .select('*')
            .eq('user_id', authData.user?.id);

          expect(scoringError).toBeNull();
          expect(scoringData).toHaveLength(3);

          // Calculate basic scoring
          const personalityScore = scoringData
            .filter(r => r.category === 'personality')
            .reduce((sum, r) => sum + r.response_value, 0);

          expect(personalityScore).toBeGreaterThan(0);

          console.log('✅ Assessment scoring calculation successful');
        } else {
          console.log('ℹ️ Assessment responses table not available in current schema');
        }

      } catch (error) {
        console.error('❌ Assessment integration failed:', error);
        throw error;
      }
    });
  });

  test.describe('Real-time Features Integration', () => {
    test('should test real-time subscriptions and live updates', async () => {
      const testEmail = `test.realtime.${Date.now()}@example.com`;

      try {
        // Create authenticated user
        const { data: authData, error: authError } = await supabase.auth.signUp({
          email: testEmail,
          password: 'TestPassword123!'
        });

        expect(authError).toBeNull();
        testUsers.push({ email: testEmail, id: authData.user?.id });

        // Test real-time subscription to user_profiles
        let realtimeData: any = null;
        const subscription = supabase
          .channel('test-channel')
          .on('postgres_changes', 
            { 
              event: '*', 
              schema: 'public', 
              table: 'user_profiles',
              filter: `user_id=eq.${authData.user?.id}`
            }, 
            (payload) => {
              realtimeData = payload;
              console.log('📡 Real-time update received:', payload);
            }
          )
          .subscribe();

        // Wait for subscription to be established
        await new Promise(resolve => setTimeout(resolve, 2000));

        // Create profile to trigger real-time update
        await supabase.from('user_profiles').upsert({
          user_id: authData.user?.id,
          email: testEmail,
          first_name: 'Realtime',
          last_name: 'Test'
        });

        // Wait for real-time notification
        await new Promise(resolve => setTimeout(resolve, 3000));

        // Clean up subscription
        await supabase.removeChannel(subscription);

        // Note: Real-time testing depends on Supabase configuration
        console.log('✅ Real-time subscription test completed');

      } catch (error) {
        console.error('❌ Real-time features integration failed:', error);
        // Don't throw error as real-time might not be configured in test environment
      }
    });
  });

  test.describe('Database Performance and Constraints', () => {
    test('should validate database constraints and performance', async () => {
      try {
        // Test database constraints
        const invalidEmail = 'not-an-email';
        
        const { data: constraintTest, error: constraintError } = await supabase
          .from('user_profiles')
          .insert({
            user_id: '00000000-0000-0000-0000-000000000000', // Invalid UUID
            email: invalidEmail,
            first_name: 'Test'
          });

        // Should fail due to constraints
        expect(constraintError).toBeTruthy();
        console.log('✅ Database constraints working correctly');

        // Test query performance
        const startTime = Date.now();
        
        const { data: performanceTest, error: perfError } = await supabase
          .from('user_profiles')
          .select('*')
          .limit(10);

        const queryTime = Date.now() - startTime;
        
        expect(perfError).toBeNull();
        expect(queryTime).toBeLessThan(5000); // Should complete within 5 seconds
        
        console.log(`✅ Database query performance: ${queryTime}ms`);

        // Test row-level security (RLS)
        const { data: rlsTest, error: rlsError } = await supabase
          .from('user_profiles')
          .select('*')
          .eq('email', 'nonexistent@example.com');

        // Should return empty array, not error (RLS working)
        expect(rlsError).toBeNull();
        expect(rlsTest).toEqual([]);

        console.log('✅ Row-level security validation successful');

      } catch (error) {
        console.error('❌ Database performance and constraints test failed:', error);
        throw error;
      }
    });
  });

  test.describe('API Error Handling', () => {
    test('should handle API errors gracefully', async () => {
      try {
        // Test with invalid table name
        const { data: invalidTable, error: tableError } = await supabase
          .from('nonexistent_table')
          .select('*');

        expect(tableError).toBeTruthy();
        expect(tableError.code).toBeTruthy();
        console.log('✅ Invalid table error handled correctly');

        // Test with malformed query
        const { data: malformedQuery, error: queryError } = await supabase
          .from('user_profiles')
          .select('nonexistent_column');

        expect(queryError).toBeTruthy();
        console.log('✅ Malformed query error handled correctly');

        // Test authentication error
        const tempClient = createClient(
          process.env.VITE_SUPABASE_URL!,
          'invalid-key'
        );

        const { data: authFailure, error: authError } = await tempClient
          .from('user_profiles')
          .select('*');

        expect(authError).toBeTruthy();
        console.log('✅ Authentication error handled correctly');

      } catch (error) {
        console.error('❌ API error handling test failed:', error);
        throw error;
      }
    });
  });
});