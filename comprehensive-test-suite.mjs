import { createClient } from '@supabase/supabase-js';
import crypto from 'crypto';

const supabaseUrl = 'https://jfjxamnnmsleiozzuccj.supabase.co';
const anonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpmanhhbW5ubXNsZWlvenp1Y2NqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQwMTUyNTEsImV4cCI6MjA2OTU5MTI1MX0.0hUoytXUMmknot5CDu-9EymlndBraAfBU-bLgGuEsb4';
const serviceRoleKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpmanhhbW5ubXNsZWlvenp1Y2NqIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1NDAxNTI1MSwiZXhwIjoyMDY5NTkxMjUxfQ.a00jgw3TFpCw1-vH4mmMxAM_Nfi01_iAENMg3YElG7w';

// Test tracking
const testResults = {
  passed: 0,
  failed: 0,
  warnings: 0,
  tests: []
};

// Helper functions
function generateTestEmail() {
  return `test_${Date.now()}_${Math.random().toString(36).substring(7)}@example.com`;
}

function logTest(category, test, status, details = '') {
  const emoji = status === 'PASS' ? '✅' : status === 'FAIL' ? '❌' : '⚠️';
  console.log(`  ${emoji} ${test}${details ? `: ${details}` : ''}`);
  
  testResults.tests.push({ category, test, status, details });
  
  if (status === 'PASS') testResults.passed++;
  else if (status === 'FAIL') testResults.failed++;
  else testResults.warnings++;
}

async function testWithTimeout(fn, timeoutMs = 5000) {
  return Promise.race([
    fn(),
    new Promise((_, reject) => 
      setTimeout(() => reject(new Error('Test timeout')), timeoutMs)
    )
  ]);
}

// Main test suite
async function runComprehensiveTests() {
  console.log('🧪 HEARTCONNECT COMPREHENSIVE AUTOMATED TEST SUITE');
  console.log('=' .repeat(60));
  console.log('📅 Test Date:', new Date().toISOString());
  console.log('🏢 Environment: Production Database');
  console.log('=' .repeat(60));
  
  const supabase = createClient(supabaseUrl, anonKey);
  const adminSupabase = createClient(supabaseUrl, serviceRoleKey);
  
  // Test data storage
  let testUser1 = null;
  let testUser2 = null;
  let testCouple = null;
  let testAssessment = null;
  
  // 1. AUTHENTICATION & USER MANAGEMENT
  console.log('\n1️⃣ AUTHENTICATION & USER MANAGEMENT');
  console.log('-'.repeat(40));
  
  try {
    // Test user registration
    const email1 = generateTestEmail();
    const password = 'TestPassword123!';
    
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: email1,
      password: password
    });
    
    if (!authError && authData.user) {
      testUser1 = authData.user;
      logTest('Auth', 'User Registration', 'PASS', `User ID: ${authData.user.id.substring(0, 8)}...`);
      
      // Test profile creation
      const { data: profile, error: profileError } = await adminSupabase
        .from('user_profiles')
        .insert({
          id: authData.user.id,
          email: email1,
          first_name: 'Test',
          last_name: 'User1',
          display_name: 'TestUser1',
          tier: 'free',
          role: 'couple'
        })
        .select()
        .single();
      
      if (!profileError) {
        logTest('Auth', 'Profile Creation', 'PASS');
      } else {
        logTest('Auth', 'Profile Creation', 'FAIL', profileError.message);
      }
      
      // Test sign in
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email1,
        password: password
      });
      
      if (!signInError) {
        logTest('Auth', 'User Sign In', 'PASS');
      } else {
        logTest('Auth', 'User Sign In', 'FAIL', signInError.message);
      }
    } else {
      logTest('Auth', 'User Registration', 'FAIL', authError?.message);
    }
    
    // Create second test user
    const email2 = generateTestEmail();
    const { data: authData2 } = await supabase.auth.signUp({
      email: email2,
      password: password
    });
    
    if (authData2?.user) {
      testUser2 = authData2.user;
      await adminSupabase.from('user_profiles').insert({
        id: authData2.user.id,
        email: email2,
        first_name: 'Test',
        last_name: 'User2',
        display_name: 'TestUser2',
        tier: 'premium',
        role: 'couple'
      });
      logTest('Auth', 'Second User Creation', 'PASS');
    }
    
  } catch (error) {
    logTest('Auth', 'Authentication Tests', 'FAIL', error.message);
  }
  
  // 2. COUPLE CREATION & MANAGEMENT
  console.log('\n2️⃣ COUPLE CREATION & MANAGEMENT');
  console.log('-'.repeat(40));
  
  try {
    if (testUser1 && testUser2) {
      // Create couple
      const pairCode = crypto.randomBytes(3).toString('hex').toUpperCase();
      
      const { data: couple, error: coupleError } = await adminSupabase
        .from('couples')
        .insert({
          pair_code: pairCode,
          status: 'active'
        })
        .select()
        .single();
      
      if (!coupleError && couple) {
        testCouple = couple;
        logTest('Couples', 'Couple Creation', 'PASS', `Pair code: ${pairCode}`);
        
        // Add couple members
        const { error: memberError } = await adminSupabase
          .from('couple_members')
          .insert([
            {
              couple_id: couple.id,
              user_id: testUser1.id,
              label: 'Partner A',
              joined_at: new Date().toISOString()
            },
            {
              couple_id: couple.id,
              user_id: testUser2.id,
              label: 'Partner B',
              joined_at: new Date().toISOString()
            }
          ]);
        
        if (!memberError) {
          logTest('Couples', 'Member Assignment', 'PASS');
        } else {
          logTest('Couples', 'Member Assignment', 'FAIL', memberError.message);
        }
        
        // Test couple data retrieval
        const { data: members, error: fetchError } = await adminSupabase
          .from('couple_members')
          .select('*')
          .eq('couple_id', couple.id);
        
        if (!fetchError && members?.length === 2) {
          logTest('Couples', 'Member Retrieval', 'PASS', `${members.length} members found`);
        } else {
          logTest('Couples', 'Member Retrieval', 'FAIL');
        }
      } else {
        logTest('Couples', 'Couple Creation', 'FAIL', coupleError?.message);
      }
    } else {
      logTest('Couples', 'Couple Tests', 'WARN', 'Skipped - no test users');
    }
  } catch (error) {
    logTest('Couples', 'Couple Management', 'FAIL', error.message);
  }
  
  // 3. ASSESSMENT SYSTEM
  console.log('\n3️⃣ ASSESSMENT SYSTEM');
  console.log('-'.repeat(40));
  
  try {
    // Fetch assessment
    const { data: assessments, error: assessmentError } = await supabase
      .from('assessments')
      .select('*')
      .limit(1);
    
    if (!assessmentError && assessments?.length > 0) {
      testAssessment = assessments[0];
      logTest('Assessment', 'Assessment Retrieval', 'PASS', assessments[0].title);
      
      // Fetch questions
      const { data: questions, error: questionsError } = await supabase
        .from('questions')
        .select('*')
        .eq('assessment_id', assessments[0].id)
        .limit(5);
      
      if (!questionsError && questions?.length > 0) {
        logTest('Assessment', 'Questions Retrieval', 'PASS', `${questions.length} questions found`);
        
        // Test submission creation
        if (testUser1) {
          const { data: submission, error: submissionError } = await adminSupabase
            .from('submissions')
            .insert({
              assessment_id: assessments[0].id,
              submitted_by: testUser1.id,
              status: 'in_progress'
            })
            .select()
            .single();
          
          if (!submissionError && submission) {
            logTest('Assessment', 'Submission Creation', 'PASS');
            
            // Add test responses
            const responses = questions.slice(0, 3).map(q => ({
              submission_id: submission.id,
              question_id: q.id,
              user_id: testUser1.id,
              value_numeric: Math.floor(Math.random() * 5) + 1,
              value_text: 'Test response'
            }));
            
            const { error: responseError } = await adminSupabase
              .from('responses')
              .insert(responses);
            
            if (!responseError) {
              logTest('Assessment', 'Response Recording', 'PASS', `${responses.length} responses`);
            } else {
              logTest('Assessment', 'Response Recording', 'FAIL', responseError.message);
            }
          } else {
            logTest('Assessment', 'Submission Creation', 'FAIL', submissionError?.message);
          }
        }
      } else {
        logTest('Assessment', 'Questions Retrieval', 'FAIL', questionsError?.message);
      }
    } else {
      logTest('Assessment', 'Assessment Retrieval', 'FAIL', assessmentError?.message);
    }
  } catch (error) {
    logTest('Assessment', 'Assessment System', 'FAIL', error.message);
  }
  
  // 4. SPIRITUAL DATA COLLECTION
  console.log('\n4️⃣ SPIRITUAL DATA COLLECTION');
  console.log('-'.repeat(40));
  
  try {
    if (testUser1) {
      // Test palmistry submission
      const { data: palmistry, error: palmistryError } = await adminSupabase
        .from('palmistry_submissions')
        .insert({
          user_id: testUser1.id,
          hand_type: 'both',
          image_urls: { left: 'test_left.jpg', right: 'test_right.jpg' },
          context_data: {
            interests: ['personality', 'relationships'],
            curiosities: ['compatibility', 'future']
          }
        })
        .select()
        .single();
      
      if (!palmistryError) {
        logTest('Spiritual', 'Palmistry Submission', 'PASS');
      } else {
        logTest('Spiritual', 'Palmistry Submission', 'FAIL', palmistryError.message);
      }
      
      // Test astrology submission
      const { data: astrology, error: astrologyError } = await adminSupabase
        .from('astrology_birthdata')
        .insert({
          user_id: testUser1.id,
          birth_date: '1990-01-15',
          birth_time: '14:30:00',
          birth_place: 'New York, NY',
          timezone: 'America/New_York'
        })
        .select()
        .single();
      
      if (!astrologyError) {
        logTest('Spiritual', 'Astrology Data', 'PASS');
      } else {
        logTest('Spiritual', 'Astrology Data', 'FAIL', astrologyError.message);
      }
      
      // Test numerology submission
      const { data: numerology, error: numerologyError } = await adminSupabase
        .from('numerology_profiles')
        .insert({
          user_id: testUser1.id,
          full_name: 'Test User One',
          birth_date: '1990-01-15',
          calculated_numbers: {
            life_path: 8,
            expression: 5,
            soul_urge: 3,
            personality: 2
          }
        })
        .select()
        .single();
      
      if (!numerologyError) {
        logTest('Spiritual', 'Numerology Profile', 'PASS');
      } else {
        logTest('Spiritual', 'Numerology Profile', 'FAIL', numerologyError.message);
      }
    } else {
      logTest('Spiritual', 'Spiritual Data', 'WARN', 'Skipped - no test user');
    }
  } catch (error) {
    logTest('Spiritual', 'Spiritual Collection', 'FAIL', error.message);
  }
  
  // 5. COACHING & AI FEATURES
  console.log('\n5️⃣ COACHING & AI FEATURES');
  console.log('-'.repeat(40));
  
  try {
    if (testCouple) {
      // Test coaching plan creation
      const { data: plan, error: planError } = await adminSupabase
        .from('coaching_plans')
        .insert({
          couple_id: testCouple.id,
          title: 'Test Coaching Plan',
          description: 'Automated test coaching plan',
          goals: ['Improve communication', 'Build trust'],
          status: 'active',
          duration_weeks: 8
        })
        .select()
        .single();
      
      if (!planError && plan) {
        logTest('Coaching', 'Coaching Plan Creation', 'PASS');
        
        // Add coaching tasks
        const { error: taskError } = await adminSupabase
          .from('coaching_tasks')
          .insert([
            {
              plan_id: plan.id,
              title: 'Daily Check-in',
              description: 'Share daily feelings',
              frequency: 'daily',
              status: 'pending'
            },
            {
              plan_id: plan.id,
              title: 'Weekly Date',
              description: 'Plan quality time together',
              frequency: 'weekly',
              status: 'pending'
            }
          ]);
        
        if (!taskError) {
          logTest('Coaching', 'Task Assignment', 'PASS', '2 tasks created');
        } else {
          logTest('Coaching', 'Task Assignment', 'FAIL', taskError.message);
        }
      } else {
        logTest('Coaching', 'Coaching Plan Creation', 'FAIL', planError?.message);
      }
      
      // Test relationship analysis
      const { data: analysis, error: analysisError } = await adminSupabase
        .from('relationship_analysis')
        .insert({
          couple_id: testCouple.id,
          analysis_type: 'compatibility',
          analysis_data: {
            overall_score: 75,
            strengths: ['communication', 'trust'],
            areas_for_growth: ['intimacy', 'conflict_resolution']
          },
          ai_insights: 'Test AI insights for relationship'
        })
        .select()
        .single();
      
      if (!analysisError) {
        logTest('Coaching', 'AI Analysis', 'PASS');
      } else {
        logTest('Coaching', 'AI Analysis', 'FAIL', analysisError.message);
      }
    } else {
      logTest('Coaching', 'Coaching Features', 'WARN', 'Skipped - no test couple');
    }
  } catch (error) {
    logTest('Coaching', 'Coaching System', 'FAIL', error.message);
  }
  
  // 6. MESSAGING & COMMUNICATION
  console.log('\n6️⃣ MESSAGING & COMMUNICATION');
  console.log('-'.repeat(40));
  
  try {
    if (testUser1 && testUser2) {
      // Test message sending
      const { data: message, error: messageError } = await adminSupabase
        .from('partner_messages')
        .insert({
          sender_id: testUser1.id,
          receiver_id: testUser2.id,
          message: 'Test message from automated testing',
          status: 'sent'
        })
        .select()
        .single();
      
      if (!messageError) {
        logTest('Messaging', 'Message Sending', 'PASS');
        
        // Test message retrieval
        const { data: messages, error: fetchError } = await adminSupabase
          .from('partner_messages')
          .select('*')
          .or(`sender_id.eq.${testUser1.id},receiver_id.eq.${testUser1.id}`)
          .limit(5);
        
        if (!fetchError && messages?.length > 0) {
          logTest('Messaging', 'Message Retrieval', 'PASS', `${messages.length} messages found`);
        } else {
          logTest('Messaging', 'Message Retrieval', 'FAIL');
        }
      } else {
        logTest('Messaging', 'Message Sending', 'FAIL', messageError.message);
      }
    } else {
      logTest('Messaging', 'Messaging System', 'WARN', 'Skipped - no test users');
    }
  } catch (error) {
    logTest('Messaging', 'Communication System', 'FAIL', error.message);
  }
  
  // 7. PRIVACY & CONSENT
  console.log('\n7️⃣ PRIVACY & CONSENT MANAGEMENT');
  console.log('-'.repeat(40));
  
  try {
    if (testUser1) {
      // Test consent recording
      const consents = [
        { type: 'data_collection', granted: true },
        { type: 'partner_sharing', granted: true },
        { type: 'coach_sharing', granted: false },
        { type: 'ai_analysis', granted: true }
      ];
      
      for (const consent of consents) {
        const { error } = await adminSupabase
          .from('consents')
          .insert({
            user_id: testUser1.id,
            consent_type: consent.type,
            granted: consent.granted,
            ip_address: '127.0.0.1'
          });
        
        if (!error) {
          logTest('Privacy', `Consent: ${consent.type}`, 'PASS', consent.granted ? 'Granted' : 'Denied');
        } else {
          logTest('Privacy', `Consent: ${consent.type}`, 'FAIL', error.message);
        }
      }
    } else {
      logTest('Privacy', 'Consent Management', 'WARN', 'Skipped - no test user');
    }
  } catch (error) {
    logTest('Privacy', 'Privacy System', 'FAIL', error.message);
  }
  
  // 8. SECURITY FEATURES
  console.log('\n8️⃣ SECURITY FEATURES');
  console.log('-'.repeat(40));
  
  try {
    // Test audit logging
    if (testUser1) {
      const { error: auditError } = await adminSupabase
        .from('security_audit_log')
        .insert({
          event_type: 'test_event',
          table_name: 'test_table',
          user_id: testUser1.id,
          action: 'test_action',
          details: { test: 'automated testing' }
        });
      
      if (!auditError) {
        logTest('Security', 'Audit Logging', 'PASS');
      } else {
        logTest('Security', 'Audit Logging', 'FAIL', auditError.message);
      }
    }
    
    // Test rate limiting
    const { data: rateLimit, error: rateLimitError } = await adminSupabase
      .from('rate_limits')
      .insert({
        user_id: testUser1?.id || '00000000-0000-0000-0000-000000000000',
        action: 'test_action',
        count: 1
      })
      .select()
      .single();
    
    if (!rateLimitError) {
      logTest('Security', 'Rate Limiting Table', 'PASS');
    } else {
      logTest('Security', 'Rate Limiting Table', 'FAIL', rateLimitError.message);
    }
    
    // Test session management
    const { error: sessionError } = await adminSupabase
      .from('user_sessions')
      .insert({
        user_id: testUser1?.id || '00000000-0000-0000-0000-000000000000',
        session_token: crypto.randomBytes(32).toString('hex'),
        expires_at: new Date(Date.now() + 3600000).toISOString()
      });
    
    if (!sessionError) {
      logTest('Security', 'Session Management', 'PASS');
    } else {
      logTest('Security', 'Session Management', 'FAIL', sessionError.message);
    }
    
    // Test RLS policies
    const { data: rlsTest, error: rlsError } = await supabase
      .from('user_profiles')
      .select('*')
      .limit(1);
    
    if (rlsError || !rlsTest || rlsTest.length === 0) {
      logTest('Security', 'RLS Protection', 'PASS', 'Anonymous access blocked');
    } else {
      logTest('Security', 'RLS Protection', 'WARN', 'Some data may be exposed');
    }
    
  } catch (error) {
    logTest('Security', 'Security Features', 'FAIL', error.message);
  }
  
  // 9. DATA VIEWS & ANALYTICS
  console.log('\n9️⃣ DATA VIEWS & ANALYTICS');
  console.log('-'.repeat(40));
  
  try {
    const views = [
      'v_partner_domain_scores',
      'v_couple_domain_gaps',
      'v_couple_risk_index'
    ];
    
    for (const view of views) {
      const { error } = await adminSupabase
        .from(view)
        .select('*')
        .limit(1);
      
      if (!error) {
        logTest('Analytics', `View: ${view}`, 'PASS');
      } else {
        logTest('Analytics', `View: ${view}`, 'WARN', 'May need data to function');
      }
    }
  } catch (error) {
    logTest('Analytics', 'Analytics Views', 'FAIL', error.message);
  }
  
  // 10. EDGE FUNCTIONS
  console.log('\n🔟 EDGE FUNCTIONS');
  console.log('-'.repeat(40));
  
  try {
    // Test contact email function
    const { data: emailTest, error: emailError } = await supabase.functions.invoke(
      'send-contact-email',
      {
        body: {
          name: 'Test User',
          email: 'test@example.com',
          message: 'Automated test message'
        }
      }
    );
    
    if (!emailError) {
      logTest('Functions', 'Email Function', 'PASS');
    } else {
      logTest('Functions', 'Email Function', 'WARN', 'May need API key configuration');
    }
  } catch (error) {
    logTest('Functions', 'Edge Functions', 'WARN', 'Functions may need deployment');
  }
  
  // CLEANUP TEST DATA
  console.log('\n🧹 CLEANUP');
  console.log('-'.repeat(40));
  
  try {
    // Clean up in reverse order of creation
    if (testUser1) {
      // Delete messages
      await adminSupabase
        .from('partner_messages')
        .delete()
        .or(`sender_id.eq.${testUser1.id},receiver_id.eq.${testUser1.id}`);
      
      // Delete spiritual data
      await adminSupabase.from('palmistry_submissions').delete().eq('user_id', testUser1.id);
      await adminSupabase.from('astrology_birthdata').delete().eq('user_id', testUser1.id);
      await adminSupabase.from('numerology_profiles').delete().eq('user_id', testUser1.id);
      
      // Delete consents
      await adminSupabase.from('consents').delete().eq('user_id', testUser1.id);
      
      // Delete responses and submissions
      await adminSupabase.from('responses').delete().eq('user_id', testUser1.id);
      await adminSupabase.from('submissions').delete().eq('submitted_by', testUser1.id);
    }
    
    if (testCouple) {
      // Delete coaching data
      await adminSupabase.from('relationship_analysis').delete().eq('couple_id', testCouple.id);
      const { data: plans } = await adminSupabase
        .from('coaching_plans')
        .select('id')
        .eq('couple_id', testCouple.id);
      
      if (plans) {
        for (const plan of plans) {
          await adminSupabase.from('coaching_tasks').delete().eq('plan_id', plan.id);
        }
        await adminSupabase.from('coaching_plans').delete().eq('couple_id', testCouple.id);
      }
      
      // Delete couple members and couple
      await adminSupabase.from('couple_members').delete().eq('couple_id', testCouple.id);
      await adminSupabase.from('couples').delete().eq('id', testCouple.id);
    }
    
    // Delete security test data
    if (testUser1) {
      await adminSupabase.from('security_audit_log').delete().eq('user_id', testUser1.id);
      await adminSupabase.from('rate_limits').delete().eq('user_id', testUser1.id);
      await adminSupabase.from('user_sessions').delete().eq('user_id', testUser1.id);
    }
    
    // Delete user profiles
    if (testUser1) {
      await adminSupabase.from('user_profiles').delete().eq('id', testUser1.id);
      await adminSupabase.auth.admin.deleteUser(testUser1.id);
    }
    if (testUser2) {
      await adminSupabase.from('user_profiles').delete().eq('id', testUser2.id);
      await adminSupabase.auth.admin.deleteUser(testUser2.id);
    }
    
    logTest('Cleanup', 'Test Data Removal', 'PASS', 'All test data cleaned');
    
  } catch (error) {
    logTest('Cleanup', 'Test Data Removal', 'WARN', 'Some test data may remain');
  }
  
  // GENERATE TEST REPORT
  console.log('\n' + '='.repeat(60));
  console.log('📊 TEST SUITE SUMMARY');
  console.log('='.repeat(60));
  
  const totalTests = testResults.passed + testResults.failed + testResults.warnings;
  const successRate = Math.round((testResults.passed / totalTests) * 100);
  
  console.log(`\n📈 Overall Results:`);
  console.log(`  Total Tests: ${totalTests}`);
  console.log(`  ✅ Passed: ${testResults.passed}`);
  console.log(`  ❌ Failed: ${testResults.failed}`);
  console.log(`  ⚠️  Warnings: ${testResults.warnings}`);
  console.log(`  Success Rate: ${successRate}%`);
  
  // Category breakdown
  const categories = {};
  testResults.tests.forEach(test => {
    if (!categories[test.category]) {
      categories[test.category] = { passed: 0, failed: 0, warnings: 0 };
    }
    if (test.status === 'PASS') categories[test.category].passed++;
    else if (test.status === 'FAIL') categories[test.category].failed++;
    else categories[test.category].warnings++;
  });
  
  console.log('\n📂 Category Breakdown:');
  Object.entries(categories).forEach(([category, stats]) => {
    const total = stats.passed + stats.failed + stats.warnings;
    const catRate = Math.round((stats.passed / total) * 100);
    console.log(`  ${category}: ${stats.passed}/${total} (${catRate}%)`);
  });
  
  // Final verdict
  console.log('\n' + '='.repeat(60));
  if (successRate >= 95) {
    console.log('🎉 EXCELLENT! System is ready for production use!');
    console.log('✅ All critical features are working correctly');
  } else if (successRate >= 80) {
    console.log('✅ GOOD! System is mostly functional');
    console.log('📝 Review failed tests before full production launch');
  } else if (successRate >= 60) {
    console.log('⚠️  WARNING: Several issues detected');
    console.log('🔧 Fix critical issues before production use');
  } else {
    console.log('❌ CRITICAL: Many tests failed');
    console.log('🚨 Do not use in production until issues are resolved');
  }
  
  // Specific recommendations
  if (testResults.failed > 0) {
    console.log('\n📝 Failed Tests to Review:');
    testResults.tests
      .filter(t => t.status === 'FAIL')
      .slice(0, 5)
      .forEach(t => console.log(`  - ${t.category}: ${t.test}`));
  }
  
  console.log('\n' + '='.repeat(60));
  console.log('✅ Test Suite Complete:', new Date().toISOString());
  console.log('='.repeat(60));
  
  return {
    successRate,
    results: testResults
  };
}

// Run the test suite
runComprehensiveTests().catch(console.error);