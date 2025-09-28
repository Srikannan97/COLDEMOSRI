const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://jfjxamnnmsleiozzuccj.supabase.co';
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpmanhhbW5ubXNsZWlvenp1Y2NqIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1NDAxNTI1MSwiZXhwIjoyMDY5NTkxMjUxfQ.a00jgw3TFpCw1-vH4mmMxAM_Nfi01_iAENMg3YElG7w';

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function testEdgeFunction() {
  try {
    console.log('🧪 Testing Edge Function with detailed error reporting...');
    console.log('Function URL: https://jfjxamnnmsleiozzuccj.supabase.co/functions/v1/spiritual-analysis');
    console.log('');

    const testPayload = {
      userId: 'test-user-123',
      analysisType: 'astrology',
      data: {
        birthDate: '1990-01-01',
        birthTime: '12:00',
        birthLocation: 'New York, NY',
        timeAccuracy: 'exact',
        interests: ['relationships', 'career'],
        relationshipQuestions: 'What does my chart say about love compatibility?'
      }
    };

    console.log('📤 Sending test payload:', JSON.stringify(testPayload, null, 2));
    console.log('');

    const startTime = Date.now();

    const { data, error } = await supabase.functions.invoke('spiritual-analysis', {
      body: testPayload
    });

    const duration = Date.now() - startTime;
    console.log(`⏱️  Request completed in ${duration}ms`);
    console.log('');

    if (error) {
      console.log('❌ Edge Function Error Details:');
      console.log('- Message:', error.message);
      console.log('- Context:', error.context || 'None');
      console.log('- Details:', error.details || 'None');
      console.log('- Hint:', error.hint || 'None');
      console.log('- Code:', error.code || 'None');

      if (error.message.includes('404')) {
        console.log('');
        console.log('💡 DIAGNOSIS: Function not found');
        console.log('🔧 SOLUTION: Re-deploy the spiritual-analysis function');
      } else if (error.message.includes('500')) {
        console.log('');
        console.log('💡 DIAGNOSIS: Internal server error in function');
        console.log('🔧 SOLUTION: Check function logs for runtime errors');
      } else if (error.message.includes('timeout')) {
        console.log('');
        console.log('💡 DIAGNOSIS: Function timeout');
        console.log('🔧 SOLUTION: Function is taking too long to respond');
      }

      return false;
    }

    if (data) {
      console.log('✅ Edge Function Response:');
      console.log('- Success:', data.success);
      console.log('- Analysis Type:', data.analysisType);
      console.log('- Message:', data.message);

      if (data.error) {
        console.log('- Error Details:', data.error);
      }

      if (data.result) {
        console.log('- Has Result Data:', !!data.result);
        console.log('- Result Keys:', Object.keys(data.result || {}));
      }

      return data.success;
    }

    console.log('⚠️  No data received but no error either');
    return false;

  } catch (err) {
    console.error('💥 Unexpected error during test:', err.message);
    console.error('Stack trace:', err.stack);
    return false;
  }
}

async function testSimpleFunction() {
  try {
    console.log('🔍 Testing with minimal payload...');

    const { data, error } = await supabase.functions.invoke('spiritual-analysis', {
      body: {
        userId: 'test',
        analysisType: 'test',
        data: { test: true }
      }
    });

    if (error) {
      console.log('❌ Simple test failed:', error.message);
      return false;
    }

    console.log('✅ Simple test response:', data);
    return true;

  } catch (err) {
    console.error('💥 Simple test error:', err.message);
    return false;
  }
}

async function main() {
  console.log('🚀 HeartConnect Edge Function Tester');
  console.log('===================================');
  console.log('');

  // Test 1: Simple test
  console.log('TEST 1: Simple connectivity test');
  console.log('--------------------------------');
  const simpleTest = await testSimpleFunction();
  console.log('');

  // Test 2: Full test
  console.log('TEST 2: Full astrology analysis test');
  console.log('------------------------------------');
  const fullTest = await testEdgeFunction();
  console.log('');

  // Summary
  console.log('📊 TEST SUMMARY');
  console.log('===============');
  console.log(`Simple Test: ${simpleTest ? '✅ PASS' : '❌ FAIL'}`);
  console.log(`Full Test: ${fullTest ? '✅ PASS' : '❌ FAIL'}`);

  if (simpleTest && fullTest) {
    console.log('');
    console.log('🎉 ALL TESTS PASSED! Your astrology analysis should work now.');
    console.log('💡 Try clicking the retry button in your application.');
  } else {
    console.log('');
    console.log('🔧 NEXT STEPS:');
    if (!simpleTest) {
      console.log('- Check if spiritual-analysis function is deployed');
      console.log('- Verify function name and endpoint');
    }
    if (simpleTest && !fullTest) {
      console.log('- Check ANTHROPIC_API_KEY environment variable');
      console.log('- Review function logs for detailed errors');
    }
  }
}

main().catch(console.error);