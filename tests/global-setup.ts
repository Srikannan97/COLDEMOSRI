import { chromium, FullConfig } from '@playwright/test';
import { supabaseTest, TEST_USERS } from './utils/test-utils';

/**
 * Global setup for HeartConnect test suite
 * Prepares test environment and creates test data
 */
async function globalSetup(config: FullConfig) {
  console.log('🚀 Setting up HeartConnect test environment...');

  // Initialize Claude-Flow testing coordination
  await initializeClaudeFlowTesting();
  
  // Clean existing test data
  await cleanTestData();
  
  // Create test users
  await createTestUsers();
  
  // Create test database records
  await createTestData();
  
  // Verify test environment
  await verifyTestEnvironment();
  
  console.log('✅ Global setup completed successfully');
}

async function initializeClaudeFlowTesting() {
  try {
    const { execSync } = await import('child_process');
    
    console.log('🐝 Initializing Claude-Flow testing coordination...');
    
    // Store test session metadata
    const testSessionData = {
      startTime: new Date().toISOString(),
      config: {
        browsers: ['chromium', 'firefox', 'webkit'],
        projects: ['desktop', 'mobile', 'accessibility', 'performance', 'security'],
        features: ['dashboard', 'ai-integration', 'messaging', 'spiritual-insights'],
        coverage_target: 90
      }
    };
    
    execSync(`npx claude-flow@alpha memory store "test-session-start" '${JSON.stringify(testSessionData)}' --namespace testing-coordination`, {
      cwd: process.cwd()
    });
    
    console.log('✅ Claude-Flow testing coordination initialized');
  } catch (error) {
    console.error('⚠️ Failed to initialize Claude-Flow testing:', error);
    // Continue with tests even if Claude-Flow fails
  }
}

async function cleanTestData() {
  console.log('🧹 Cleaning existing test data...');
  
  try {
    // Delete test users and related data
    const testEmails = [
      TEST_USERS.coach.email,
      TEST_USERS.couple.partner1.email,
      TEST_USERS.couple.partner2.email,
      TEST_USERS.admin.email
    ];
    
    // Clean user data
    for (const email of testEmails) {
      await supabaseTest.auth.admin.deleteUser(email);
    }
    
    // Clean test-specific database records
    await supabaseTest.from('test_screenshots').delete().neq('id', '');
    await supabaseTest.from('test_performance').delete().neq('id', '');
    await supabaseTest.from('test_artifacts').delete().neq('id', '');
    
    console.log('✅ Test data cleaned');
  } catch (error) {
    console.log('⚠️ Some test data cleanup failed (expected on first run):', error.message);
  }
}

async function createTestUsers() {
  console.log('👥 Creating test users...');
  
  try {
    // Create coach user
    const { data: coachData } = await supabaseTest.auth.admin.createUser({
      email: TEST_USERS.coach.email,
      password: TEST_USERS.coach.password,
      email_confirm: true,
      user_metadata: {
        first_name: TEST_USERS.coach.firstName,
        last_name: TEST_USERS.coach.lastName,
        role: 'coach'
      }
    });
    
    if (coachData.user) {
      await supabaseTest.from('user_profiles').upsert({
        id: coachData.user.id,
        first_name: TEST_USERS.coach.firstName,
        last_name: TEST_USERS.coach.lastName,
        email: TEST_USERS.coach.email,
        role: 'coach',
        is_active: true
      });
    }

    // Create couple users
    const { data: partner1Data } = await supabaseTest.auth.admin.createUser({
      email: TEST_USERS.couple.partner1.email,
      password: TEST_USERS.couple.partner1.password,
      email_confirm: true,
      user_metadata: {
        first_name: TEST_USERS.couple.partner1.firstName,
        last_name: TEST_USERS.couple.partner1.lastName,
        role: 'couple'
      }
    });

    const { data: partner2Data } = await supabaseTest.auth.admin.createUser({
      email: TEST_USERS.couple.partner2.email,
      password: TEST_USERS.couple.partner2.password,
      email_confirm: true,
      user_metadata: {
        first_name: TEST_USERS.couple.partner2.firstName,
        last_name: TEST_USERS.couple.partner2.lastName,
        role: 'couple'
      }
    });

    // Create admin user
    const { data: adminData } = await supabaseTest.auth.admin.createUser({
      email: TEST_USERS.admin.email,
      password: TEST_USERS.admin.password,
      email_confirm: true,
      user_metadata: {
        first_name: TEST_USERS.admin.firstName,
        last_name: TEST_USERS.admin.lastName,
        role: 'admin'
      }
    });

    // Create user profiles
    if (partner1Data.user) {
      await supabaseTest.from('user_profiles').upsert({
        id: partner1Data.user.id,
        first_name: TEST_USERS.couple.partner1.firstName,
        last_name: TEST_USERS.couple.partner1.lastName,
        email: TEST_USERS.couple.partner1.email,
        role: 'couple',
        is_active: true
      });
    }

    if (partner2Data.user) {
      await supabaseTest.from('user_profiles').upsert({
        id: partner2Data.user.id,
        first_name: TEST_USERS.couple.partner2.firstName,
        last_name: TEST_USERS.couple.partner2.lastName,
        email: TEST_USERS.couple.partner2.email,
        role: 'couple',
        is_active: true
      });
    }

    if (adminData.user) {
      await supabaseTest.from('user_profiles').upsert({
        id: adminData.user.id,
        first_name: TEST_USERS.admin.firstName,
        last_name: TEST_USERS.admin.lastName,
        email: TEST_USERS.admin.email,
        role: 'admin',
        is_active: true
      });
    }

    console.log('✅ Test users created');
  } catch (error) {
    console.error('❌ Failed to create test users:', error);
    throw error;
  }
}

async function createTestData() {
  console.log('📊 Creating test database records...');
  
  try {
    // Create test assessment
    const { data: assessment } = await supabaseTest.from('assessments').insert({
      name: 'Test Assessment',
      description: 'Test assessment for automated testing',
      is_active: true,
      version: '1.0'
    }).select().single();

    // Create test questions (simplified set)
    const testQuestions = [
      {
        assessment_id: assessment.id,
        domain: 'communication',
        question_text: 'How well do you communicate with your partner?',
        question_type: 'likert',
        order_index: 1,
        is_active: true
      },
      {
        assessment_id: assessment.id,
        domain: 'trust',
        question_text: 'How much do you trust your partner?',
        question_type: 'likert',
        order_index: 2,
        is_active: true
      },
      {
        assessment_id: assessment.id,
        domain: 'intimacy',
        question_text: 'How satisfied are you with intimacy in your relationship?',
        question_type: 'likert',
        order_index: 3,
        is_active: true
      }
    ];

    await supabaseTest.from('questions').insert(testQuestions);

    // Create test storage buckets
    await supabaseTest.storage.createBucket('test-palmistry-photos', {
      public: true,
      fileSizeLimit: 5242880,
      allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp']
    });

    console.log('✅ Test database records created');
  } catch (error) {
    console.log('⚠️ Some test data creation failed (may already exist):', error.message);
  }
}

async function verifyTestEnvironment() {
  console.log('🔍 Verifying test environment...');
  
  const browser = await chromium.launch();
  const context = await browser.newContext();
  const page = await context.newPage();
  
  try {
    // Check if development server is running
    await page.goto(process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:5173');
    await page.waitForSelector('body', { timeout: 10000 });
    
    console.log('✅ Application server is accessible');
  } catch (error) {
    console.error('❌ Application server is not accessible:', error.message);
    throw new Error('Test environment verification failed');
  } finally {
    await context.close();
    await browser.close();
  }
}

export default globalSetup;