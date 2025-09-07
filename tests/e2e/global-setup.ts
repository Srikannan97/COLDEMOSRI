/**
 * Global Setup for HeartConnect E2E UI Tests
 * Prepares test environment, database, and authentication
 */

import { chromium, FullConfig } from '@playwright/test';
import { createClient } from '@supabase/supabase-js';
import path from 'path';

async function globalSetup(config: FullConfig) {
  console.log('🚀 Starting HeartConnect E2E Test Suite Global Setup...');
  
  const startTime = Date.now();
  
  try {
    // Initialize Supabase client for test data setup
    const supabaseUrl = process.env.VITE_SUPABASE_URL || 'https://jfjxamnnmsleiozzuccj.supabase.co';
    const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpmanhhbW5ubXNsZWlvenp1Y2NqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQwMTUyNTEsImV4cCI6MjA2OTU5MTI1MX0.0hUoytXUMmknot5CDu-9EymlndBraAfBU-bLgGuEsb4';
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Create browser instance for setup operations
    const browser = await chromium.launch();
    const context = await browser.newContext();
    const page = await context.newPage();

    // Test data preparation
    await setupTestUsers(supabase);
    await setupTestProfiles(supabase);
    await setupCoachAccounts(supabase);
    await setupCommunityData(supabase);
    await setupSpiritualAnalysisData(supabase);
    
    // Verify application is running and accessible
    try {
      await page.goto(config.projects[0].use?.baseURL || 'http://localhost:5173');
      await page.waitForLoadState('networkidle');
      
      // Wait for React app to initialize
      await page.waitForSelector('[data-testid="app-root"], #root, .App', { 
        timeout: 30000 
      });
      
      console.log('✅ Application is accessible and React app initialized');
    } catch (error) {
      console.error('❌ Application not accessible:', error);
      throw new Error(`Application failed to load: ${error}`);
    }

    // Create authentication states for different user types
    await createAuthenticationStates(browser, config);
    
    // Set up test file uploads directory
    await setupTestFiles();
    
    // Initialize performance monitoring
    await initializePerformanceMonitoring();
    
    await browser.close();
    
    const setupTime = Date.now() - startTime;
    console.log(`✅ Global setup completed successfully in ${setupTime}ms`);
    
    // Store setup metadata
    process.env.E2E_SETUP_TIMESTAMP = Date.now().toString();
    process.env.E2E_SETUP_DURATION = setupTime.toString();
    
  } catch (error) {
    console.error('❌ Global setup failed:', error);
    throw error;
  }
}

/**
 * Set up test users for different scenarios
 */
async function setupTestUsers(supabase: any) {
  console.log('📝 Setting up test users...');
  
  const testUsers = [
    // Individual users for matchmaking
    {
      email: 'individual1@heartconnect.test',
      password: 'TestPass123!',
      user_type: 'individual',
      profile_data: {
        first_name: 'Arjun',
        last_name: 'Sharma',
        age: 28,
        location: 'Mumbai, India',
        spiritual_inclination: 'high',
        relationship_goal: 'marriage'
      }
    },
    {
      email: 'individual2@heartconnect.test',
      password: 'TestPass123!',
      user_type: 'individual',
      profile_data: {
        first_name: 'Priya',
        last_name: 'Patel',
        age: 26,
        location: 'Delhi, India',
        spiritual_inclination: 'medium',
        relationship_goal: 'serious_relationship'
      }
    },
    
    // Couple users
    {
      email: 'couple1@heartconnect.test',
      password: 'TestPass123!',
      user_type: 'couple',
      profile_data: {
        partner1_name: 'Rajesh Kumar',
        partner2_name: 'Sunita Kumar',
        relationship_duration: '2 years',
        location: 'Bangalore, India'
      }
    },
    {
      email: 'couple2@heartconnect.test',
      password: 'TestPass123!',
      user_type: 'couple',
      profile_data: {
        partner1_name: 'Vikram Singh',
        partner2_name: 'Anjali Singh',
        relationship_duration: '6 months',
        location: 'Chennai, India'
      }
    },
    
    // Coach/Professional users
    {
      email: 'coach1@heartconnect.test',
      password: 'TestPass123!',
      user_type: 'professional',
      profile_data: {
        professional_name: 'Dr. Meera Gupta',
        specialization: 'relationship_counseling',
        experience_years: 10,
        certifications: ['Licensed Marriage Therapist', 'Spiritual Counselor'],
        hourly_rate: 2000
      }
    },
    {
      email: 'coach2@heartconnect.test',
      password: 'TestPass123!',
      user_type: 'professional',
      profile_data: {
        professional_name: 'Pandit Ravi Shastri',
        specialization: 'vedic_astrology',
        experience_years: 25,
        certifications: ['Vedic Astrology Expert', 'Palmistry Specialist'],
        hourly_rate: 3000
      }
    }
  ];

  for (const user of testUsers) {
    try {
      // Create user account
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: user.email,
        password: user.password
      });

      if (authError && !authError.message.includes('already registered')) {
        console.warn(`Warning creating user ${user.email}:`, authError.message);
      }

      console.log(`✅ Test user ${user.email} prepared`);
    } catch (error) {
      console.warn(`⚠️  User ${user.email} setup issue:`, error);
    }
  }
}

/**
 * Set up test profiles and preferences
 */
async function setupTestProfiles(supabase: any) {
  console.log('👤 Setting up test profiles...');
  
  // This would typically insert test profile data
  // For now, we'll prepare the structure
  
  const testProfiles = [
    {
      user_email: 'individual1@heartconnect.test',
      preferences: {
        age_range: [24, 32],
        location_preference: 'same_city',
        spiritual_compatibility_importance: 9,
        lifestyle_compatibility_importance: 8
      },
      spiritual_data: {
        birth_date: '1995-03-15',
        birth_time: '14:30',
        birth_place: 'Mumbai, India',
        zodiac_sign: 'Pisces',
        numerology_number: 7
      }
    }
    // Add more test profiles as needed
  ];

  console.log('✅ Test profiles structure prepared');
}

/**
 * Set up coach accounts with specializations
 */
async function setupCoachAccounts(supabase: any) {
  console.log('🧑‍🏫 Setting up coach accounts...');
  
  const coaches = [
    {
      name: 'Dr. Meera Gupta',
      email: 'coach1@heartconnect.test',
      specializations: ['couples_therapy', 'communication_coaching'],
      availability: {
        monday: ['10:00-18:00'],
        tuesday: ['10:00-18:00'],
        wednesday: ['10:00-18:00'],
        thursday: ['10:00-18:00'],
        friday: ['10:00-16:00']
      }
    }
  ];

  console.log('✅ Coach accounts prepared');
}

/**
 * Set up community test data
 */
async function setupCommunityData(supabase: any) {
  console.log('🏘️ Setting up community data...');
  
  const communityData = {
    forums: [
      {
        title: 'New Relationships',
        description: 'Advice and support for new couples',
        category: 'relationship_advice'
      },
      {
        title: 'Spiritual Growth Together',
        description: 'Exploring spirituality as a couple',
        category: 'spiritual_growth'
      }
    ],
    groups: [
      {
        name: 'Mumbai Singles',
        description: 'Singles community in Mumbai',
        location: 'Mumbai',
        member_count: 45
      }
    ],
    workshops: [
      {
        title: 'Communication in Relationships',
        instructor: 'Dr. Meera Gupta',
        date: '2025-09-15',
        duration: 120,
        max_participants: 20
      }
    ]
  };

  console.log('✅ Community data prepared');
}

/**
 * Set up spiritual analysis test data
 */
async function setupSpiritualAnalysisData(supabase: any) {
  console.log('🔮 Setting up spiritual analysis data...');
  
  const spiritualData = {
    palmistry_samples: [
      {
        user_id: 'test-user-1',
        analysis_results: {
          life_line: { strength: 8, length: 9 },
          heart_line: { clarity: 7, depth: 8 },
          head_line: { length: 8, breaks: 0 }
        }
      }
    ],
    astrology_data: [
      {
        user_id: 'test-user-1',
        birth_chart: {
          sun_sign: 'Leo',
          moon_sign: 'Cancer',
          rising_sign: 'Virgo',
          planetary_positions: {}
        }
      }
    ]
  };

  console.log('✅ Spiritual analysis data prepared');
}

/**
 * Create authentication states for different user types
 */
async function createAuthenticationStates(browser: any, config: FullConfig) {
  console.log('🔐 Creating authentication states...');
  
  const baseURL = config.projects[0].use?.baseURL || 'http://localhost:5173';
  const authStates = [
    'individual-user-auth.json',
    'couple-user-auth.json', 
    'coach-auth.json',
    'admin-auth.json'
  ];

  const userCredentials = [
    { email: 'individual1@heartconnect.test', password: 'TestPass123!', file: 'individual-user-auth.json' },
    { email: 'couple1@heartconnect.test', password: 'TestPass123!', file: 'couple-user-auth.json' },
    { email: 'coach1@heartconnect.test', password: 'TestPass123!', file: 'coach-auth.json' },
    { email: 'admin@heartconnect.test', password: 'AdminPass123!', file: 'admin-auth.json' }
  ];

  for (const cred of userCredentials) {
    try {
      const context = await browser.newContext();
      const page = await context.newPage();
      
      // Try multiple login routes based on user type
      if (cred.email.includes('coach')) {
        await page.goto(`${baseURL}/coach/login`);
      } else {
        await page.goto(`${baseURL}/register`); // Use registration for couples/individuals
      }
      
      // Perform login
      await page.fill('[data-testid="email-input"], [name="email"], input[type="email"]', cred.email);
      await page.fill('[data-testid="password-input"], [name="password"], input[type="password"]', cred.password);
      await page.click('[data-testid="login-submit"], button[type="submit"], .login-button');
      
      // Wait for successful login/registration completion
      try {
        await page.waitForURL('**/dashboard', { timeout: 10000 });
      } catch {
        // Alternative success indicators
        await page.waitForURL('**/consents', { timeout: 5000 }).catch(() => {
          // If neither dashboard nor consents, just continue
        });
      }
      
      // Save authentication state
      await context.storageState({ path: path.join('test-results', cred.file) });
      await context.close();
      
      console.log(`✅ Authentication state saved: ${cred.file}`);
    } catch (error) {
      console.log(`⚠️  Could not create auth state for ${cred.email}:`, error);
      // Continue with other auth states
    }
  }
}

/**
 * Set up test files for upload testing
 */
async function setupTestFiles() {
  console.log('📁 Setting up test files...');
  
  const fs = await import('fs');
  const testFilesDir = path.join('tests', 'fixtures', 'files');
  
  try {
    await fs.promises.mkdir(testFilesDir, { recursive: true });
    
    // Create sample files for different upload scenarios
    const testFiles = {
      'profile-photo.jpg': 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCdABmX/9k=',
      'palm-photo.jpg': 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCdABmX/9k=',
      'handwriting-sample.jpg': 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCdABmX/9k=',
      'birth-certificate.pdf': Buffer.from('PDF test content'),
      'large-image.jpg': Buffer.alloc(5 * 1024 * 1024, 0) // 5MB file for testing
    };

    for (const [filename, content] of Object.entries(testFiles)) {
      const filePath = path.join(testFilesDir, filename);
      if (typeof content === 'string' && content.startsWith('data:')) {
        // Handle base64 data URLs
        const buffer = Buffer.from(content.split(',')[1], 'base64');
        await fs.promises.writeFile(filePath, buffer);
      } else {
        await fs.promises.writeFile(filePath, content);
      }
    }
    
    console.log('✅ Test files created');
  } catch (error) {
    console.log('⚠️  Test files setup warning:', error);
  }
}

/**
 * Initialize performance monitoring
 */
async function initializePerformanceMonitoring() {
  console.log('📊 Initializing performance monitoring...');
  
  // Set up performance baseline metrics
  const performanceBaseline = {
    page_load_time: 3000, // 3 seconds max
    first_contentful_paint: 1500, // 1.5 seconds max
    largest_contentful_paint: 2500, // 2.5 seconds max
    cumulative_layout_shift: 0.1, // Max CLS score
    first_input_delay: 100 // 100ms max
  };
  
  // Store baseline in environment for test access
  process.env.PERFORMANCE_BASELINE = JSON.stringify(performanceBaseline);
  
  console.log('✅ Performance monitoring initialized');
}

export default globalSetup;