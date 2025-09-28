const { createClient } = require('@supabase/supabase-js');

// Configuration
const supabaseUrl = 'https://jfjxamnnmsleiozzuccj.supabase.co';
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpmanhhbW5ubXNsZWlvenp1Y2NqIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1NDAxNTI1MSwiZXhwIjoyMDY5NTkxMjUxfQ.a00jgw3TFpCw1-vH4mmMxAM_Nfi01_iAENMg3YElG7w';

const supabase = createClient(supabaseUrl, supabaseServiceKey);

// Test user credentials
const testUsers = [
  {
    email: 'testuser1@heartconnect.demo',
    password: 'HeartConnect2024!',
    profile: {
      first_name: 'Alex',
      last_name: 'Johnson',
      role: 'individual'
    }
  },
  {
    email: 'testuser2@heartconnect.demo',
    password: 'HeartConnect2024!',
    profile: {
      first_name: 'Sarah',
      last_name: 'Smith',
      role: 'individual'
    }
  },
  {
    email: 'couple1@heartconnect.demo',
    password: 'HeartConnect2024!',
    profile: {
      first_name: 'Michael',
      last_name: 'Brown',
      role: 'couple'
    }
  },
  {
    email: 'couple2@heartconnect.demo',
    password: 'HeartConnect2024!',
    profile: {
      first_name: 'Emma',
      last_name: 'Davis',
      role: 'couple'
    }
  },
  {
    email: 'coach@heartconnect.demo',
    password: 'HeartConnect2024!',
    profile: {
      first_name: 'Dr. Jennifer',
      last_name: 'Wilson',
      role: 'coach'
    }
  }
];

async function createTestUsers() {
  console.log('🔄 Creating test users for HeartConnect...');

  const results = [];

  for (const testUser of testUsers) {
    try {
      console.log(`\n📧 Creating user: ${testUser.email}`);

      // Create auth user
      const { data: authData, error: authError } = await supabase.auth.admin.createUser({
        email: testUser.email,
        password: testUser.password,
        email_confirm: true,
        user_metadata: testUser.profile
      });

      if (authError) {
        console.error(`❌ Auth error for ${testUser.email}:`, authError.message);
        results.push({ email: testUser.email, success: false, error: authError.message });
        continue;
      }

      console.log(`✅ Auth user created: ${authData.user.id}`);

      // Create individual user profile if needed
      if (testUser.profile.role === 'individual' || testUser.profile.role === 'couple') {
        try {
          const { data: profileData, error: profileError } = await supabase
            .from('individual_user_profiles')
            .insert({
              user_id: authData.user.id,
              first_name: testUser.profile.first_name,
              last_name: testUser.profile.last_name,
              display_name: `${testUser.profile.first_name} ${testUser.profile.last_name}`,
              matchmaking_status: 'available',
              relationship_status: 'single',
              looking_for: 'long_term',
              profile_completeness_score: 25
            })
            .select()
            .single();

          if (profileError) {
            console.warn(`⚠️ Profile creation warning for ${testUser.email}:`, profileError.message);
          } else {
            console.log(`✅ Profile created for ${testUser.email}`);
          }
        } catch (profileErr) {
          console.warn(`⚠️ Profile creation failed for ${testUser.email}:`, profileErr.message);
        }
      }

      results.push({
        email: testUser.email,
        password: testUser.password,
        success: true,
        userId: authData.user.id,
        role: testUser.profile.role
      });

    } catch (error) {
      console.error(`❌ Failed to create ${testUser.email}:`, error.message);
      results.push({ email: testUser.email, success: false, error: error.message });
    }
  }

  console.log('\n📊 Test User Creation Summary:');
  console.log('=' .repeat(60));

  const successful = results.filter(r => r.success);
  const failed = results.filter(r => !r.success);

  console.log(`✅ Successfully created: ${successful.length}/${testUsers.length} users`);

  if (successful.length > 0) {
    console.log('\n🔑 TEST USER CREDENTIALS:');
    console.log('=' .repeat(60));
    successful.forEach(user => {
      console.log(`📧 Email: ${user.email}`);
      console.log(`🔐 Password: ${user.password}`);
      console.log(`👤 Role: ${user.role}`);
      console.log(`🆔 User ID: ${user.userId}`);
      console.log('-'.repeat(40));
    });
  }

  if (failed.length > 0) {
    console.log('\n❌ Failed Users:');
    failed.forEach(user => {
      console.log(`- ${user.email}: ${user.error}`);
    });
  }

  console.log('\n🌐 Access the application at: http://localhost:5174');
  console.log('📝 Use any of the above credentials to test different user flows');

  return results;
}

// Run the script
createTestUsers()
  .then(() => {
    console.log('\n✅ Test user creation completed!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Script failed:', error);
    process.exit(1);
  });