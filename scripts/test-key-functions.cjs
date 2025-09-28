const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://jfjxamnnmsleiozzuccj.supabase.co';
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpmanhhbW5ubXNsZWlvenp1Y2NqIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1NDAxNTI1MSwiZXhwIjoyMDY5NTkxMjUxfQ.a00jgw3TFpCw1-vH4mmMxAM_Nfi01_iAENMg3YElG7w';

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function testFunction(functionName, payload, timeout = 10000) {
  console.log(`\n🧪 Testing ${functionName}...`);

  const startTime = Date.now();

  try {
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => reject(new Error('TIMEOUT')), timeout);
    });

    const testPromise = supabase.functions.invoke(functionName, { body: payload });
    const { data, error } = await Promise.race([testPromise, timeoutPromise]);

    const duration = Date.now() - startTime;

    if (error) {
      console.log(`❌ FAILED (${duration}ms): ${error.message}`);
      return false;
    }

    if (data) {
      console.log(`✅ SUCCESS (${duration}ms)`);
      if (data.success !== undefined) {
        console.log(`   Success flag: ${data.success}`);
      }
      if (data.message) {
        console.log(`   Message: ${data.message.substring(0, 100)}...`);
      }
      if (data.error) {
        console.log(`   Error in response: ${JSON.stringify(data.error)}`);
      }
      return true;
    }

    console.log(`⚠️  No response data (${duration}ms)`);
    return false;

  } catch (err) {
    const duration = Date.now() - startTime;
    console.log(`💥 ERROR (${duration}ms): ${err.message}`);
    return false;
  }
}

async function testKeyFunctions() {
  console.log('🚀 Testing Key Edge Functions After Environment Setup');
  console.log('=====================================================');

  const tests = [
    // Test email function
    ['send-contact-email', {
      name: 'Test User',
      email: 'test@example.com',
      subject: 'Test',
      message: 'Test message'
    }],

    // Test AI content generator
    ['ai-content-generator', {
      contentType: 'blog',
      topic: 'test',
      length: 'short'
    }],

    // Test spiritual analysis (our main concern)
    ['spiritual-analysis', {
      userId: 'test-user-123',
      analysisType: 'astrology',
      data: {
        birthDate: '1990-01-01',
        birthTime: '12:00',
        birthLocation: 'New York, NY'
      }
    }, 20000],

    // Test secure operations
    ['secure-operations', {
      operation: 'test',
      data: { test: true }
    }],

    // Test analytics
    ['analytics-engine', {
      query: 'test_analytics',
      parameters: { userId: 'test-123' }
    }]
  ];

  let successCount = 0;

  for (const [functionName, payload, timeout] of tests) {
    const success = await testFunction(functionName, payload, timeout);
    if (success) successCount++;

    // Wait between tests
    await new Promise(resolve => setTimeout(resolve, 2000));
  }

  console.log('\n📊 SUMMARY');
  console.log('===========');
  console.log(`Working: ${successCount}/${tests.length} functions`);

  if (successCount === tests.length) {
    console.log('🎉 ALL KEY FUNCTIONS WORKING!');
  } else if (successCount > 0) {
    console.log('⚠️  Some functions working, others need debugging');
  } else {
    console.log('🚨 No functions working - systematic issue');
  }

  return successCount;
}

testKeyFunctions().catch(console.error);