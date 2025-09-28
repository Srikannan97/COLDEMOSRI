const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://jfjxamnnmsleiozzuccj.supabase.co';
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpmanhhbW5ubXNsZWlvenp1Y2NqIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1NDAxNTI1MSwiZXhwIjoyMDY5NTkxMjUxfQ.a00jgw3TFpCw1-vH4mmMxAM_Nfi01_iAENMg3YElG7w';

const supabase = createClient(supabaseUrl, supabaseServiceKey);

// Define test payloads for each function
const testConfigs = {
  'send-contact-email': {
    payload: {
      name: 'Test User',
      email: 'test@example.com',
      subject: 'Test Contact Form',
      message: 'This is a test message from function testing.'
    },
    timeout: 10000
  },
  'secure-operations': {
    payload: {
      operation: 'test',
      data: { test: true }
    },
    timeout: 5000
  },
  'ai-content-generator': {
    payload: {
      contentType: 'blog',
      topic: 'relationship advice',
      length: 'short',
      tone: 'professional'
    },
    timeout: 15000
  },
  'therapy-portal-operations': {
    payload: {
      operation: 'status_check',
      data: { test: true }
    },
    timeout: 5000
  },
  'ai-correlations': {
    payload: {
      userId: 'test-user-123',
      dataType: 'compatibility',
      metrics: ['communication', 'trust']
    },
    timeout: 10000
  },
  'ai-insights': {
    payload: {
      userId: 'test-user-123',
      analysisType: 'relationship',
      data: { testData: true }
    },
    timeout: 10000
  },
  'analytics-engine': {
    payload: {
      query: 'test_analytics',
      parameters: { userId: 'test-123' }
    },
    timeout: 10000
  },
  'matchmaking-security': {
    payload: {
      userId: 'test-user-123',
      operation: 'validate_profile'
    },
    timeout: 5000
  },
  'ml-predictions': {
    payload: {
      modelType: 'compatibility',
      inputData: { age: 25, interests: ['music', 'travel'] }
    },
    timeout: 15000
  },
  'realtime-predictions': {
    payload: {
      userId: 'test-user-123',
      predictionType: 'compatibility',
      contextData: { test: true }
    },
    timeout: 10000
  },
  'smart-goals': {
    payload: {
      userId: 'test-user-123',
      goalType: 'relationship',
      currentStatus: { test: true }
    },
    timeout: 10000
  },
  'spiritual-analysis': {
    payload: {
      userId: 'test-user-123',
      analysisType: 'astrology',
      data: {
        birthDate: '1990-01-01',
        birthTime: '12:00',
        birthLocation: 'New York, NY'
      }
    },
    timeout: 20000
  },
  'test-spiritual': {
    payload: {
      userId: 'test-user-123',
      analysisType: 'test',
      data: { test: true }
    },
    timeout: 5000
  }
};

async function testFunction(functionName, config) {
  console.log(`\n🧪 Testing ${functionName}...`);
  console.log(`⏱️  Timeout: ${config.timeout}ms`);

  const startTime = Date.now();

  try {
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => reject(new Error('TIMEOUT')), config.timeout);
    });

    const testPromise = supabase.functions.invoke(functionName, {
      body: config.payload
    });

    const { data, error } = await Promise.race([testPromise, timeoutPromise]);

    const duration = Date.now() - startTime;

    if (error) {
      console.log(`❌ FAILED (${duration}ms)`);
      console.log(`   Error: ${error.message}`);

      if (error.message.includes('404')) {
        console.log(`   💡 Suggestion: Function may not be deployed or endpoint incorrect`);
      } else if (error.message.includes('500')) {
        console.log(`   💡 Suggestion: Internal server error - check function code`);
      } else if (error.message.includes('timeout') || error.message === 'TIMEOUT') {
        console.log(`   💡 Suggestion: Function taking longer than ${config.timeout}ms`);
      }

      return { success: false, error: error.message, duration };
    }

    if (data) {
      console.log(`✅ SUCCESS (${duration}ms)`);
      console.log(`   Response type: ${typeof data}`);

      if (data.success !== undefined) {
        console.log(`   Success flag: ${data.success}`);
      }

      if (data.error) {
        console.log(`   Response error: ${JSON.stringify(data.error)}`);
      }

      if (data.message) {
        console.log(`   Message: ${data.message}`);
      }

      return { success: true, data, duration };
    }

    console.log(`⚠️  UNKNOWN (${duration}ms) - No data or error`);
    return { success: false, error: 'No response data', duration };

  } catch (err) {
    const duration = Date.now() - startTime;
    console.log(`💥 ERROR (${duration}ms)`);
    console.log(`   Exception: ${err.message}`);
    return { success: false, error: err.message, duration };
  }
}

async function testAllFunctions() {
  console.log('🚀 HeartConnect Edge Functions Comprehensive Test');
  console.log('=================================================');
  console.log(`Testing ${Object.keys(testConfigs).length} functions...`);

  const results = {};
  let successCount = 0;
  let totalDuration = 0;

  for (const [functionName, config] of Object.entries(testConfigs)) {
    const result = await testFunction(functionName, config);
    results[functionName] = result;

    if (result.success) successCount++;
    totalDuration += result.duration;

    // Small delay between tests
    await new Promise(resolve => setTimeout(resolve, 1000));
  }

  // Summary
  console.log('\n📊 TEST SUMMARY');
  console.log('================');
  console.log(`Total Functions: ${Object.keys(testConfigs).length}`);
  console.log(`Successful: ${successCount}`);
  console.log(`Failed: ${Object.keys(testConfigs).length - successCount}`);
  console.log(`Total Duration: ${totalDuration}ms`);
  console.log(`Average Duration: ${Math.round(totalDuration / Object.keys(testConfigs).length)}ms`);

  console.log('\n📋 DETAILED RESULTS');
  console.log('===================');

  // Successful functions
  const successful = Object.entries(results).filter(([, result]) => result.success);
  if (successful.length > 0) {
    console.log(`\n✅ WORKING FUNCTIONS (${successful.length}):`);
    successful.forEach(([name, result]) => {
      console.log(`   • ${name} (${result.duration}ms)`);
    });
  }

  // Failed functions
  const failed = Object.entries(results).filter(([, result]) => !result.success);
  if (failed.length > 0) {
    console.log(`\n❌ FAILED FUNCTIONS (${failed.length}):`);
    failed.forEach(([name, result]) => {
      console.log(`   • ${name}: ${result.error} (${result.duration}ms)`);
    });

    console.log('\n🔧 RECOMMENDATIONS:');
    failed.forEach(([name, result]) => {
      if (result.error.includes('500')) {
        console.log(`   • ${name}: Check function code for runtime errors`);
      } else if (result.error.includes('404')) {
        console.log(`   • ${name}: Verify function deployment and endpoint`);
      } else if (result.error.includes('TIMEOUT')) {
        console.log(`   • ${name}: Function may be taking too long or stuck`);
      } else {
        console.log(`   • ${name}: ${result.error}`);
      }
    });
  }

  if (successCount === Object.keys(testConfigs).length) {
    console.log('\n🎉 ALL FUNCTIONS WORKING PERFECTLY!');
  } else if (successCount > 0) {
    console.log(`\n⚠️  ${successCount}/${Object.keys(testConfigs).length} functions working. Some need attention.`);
  } else {
    console.log('\n🚨 NO FUNCTIONS WORKING. Check environment setup.');
  }
}

// Run the tests
testAllFunctions().catch(console.error);