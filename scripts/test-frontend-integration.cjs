const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://jfjxamnnmsleiozzuccj.supabase.co';
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpmanhhbW5ubXNsZWlvenp1Y2NqIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1NDAxNTI1MSwiZXhwIjoyMDY5NTkxMjUxfQ.a00jgw3TFpCw1-vH4mmMxAM_Nfi01_iAENMg3YElG7w';

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function testFrontendIntegration() {
  console.log('🧪 Testing frontend integration simulation...');

  const testData = {
    userId: 'test-frontend-123',
    analysisType: 'astrology',
    data: {
      birthDate: '1990-01-01',
      birthTime: '12:00',
      birthLocation: 'New York, NY'
    }
  };

  // Test 1: Direct call without timeout (like our backend tests)
  console.log('\n1️⃣ Testing direct call (no timeout logic)...');
  try {
    const startTime = Date.now();
    const { data, error } = await supabase.functions.invoke('spiritual-analysis', {
      body: testData
    });
    const duration = Date.now() - startTime;

    if (error) {
      console.log(`❌ Direct call failed (${duration}ms):`, error.message);
    } else if (data && data.success) {
      console.log(`✅ Direct call succeeded (${duration}ms)`);
    } else {
      console.log(`⚠️ Direct call returned unexpected response (${duration}ms):`, data);
    }
  } catch (err) {
    console.log(`💥 Direct call exception:`, err.message);
  }

  // Test 2: With 30-second timeout (like frontend)
  console.log('\n2️⃣ Testing with 30-second timeout (frontend simulation)...');
  try {
    const startTime = Date.now();

    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => {
        reject(new Error('ANALYSIS_TIMEOUT'));
      }, 30 * 1000);
    });

    const analysisPromise = supabase.functions.invoke('spiritual-analysis', {
      body: testData
    });

    const { data, error } = await Promise.race([analysisPromise, timeoutPromise]);
    const duration = Date.now() - startTime;

    if (error) {
      console.log(`❌ Timeout test failed (${duration}ms):`, error.message);
    } else if (data && data.success) {
      console.log(`✅ Timeout test succeeded (${duration}ms)`);
    } else {
      console.log(`⚠️ Timeout test returned unexpected response (${duration}ms):`, data);
    }
  } catch (err) {
    const duration = Date.now() - Date.now();
    if (err.message === 'ANALYSIS_TIMEOUT') {
      console.log(`⏰ Timeout test timed out after 30 seconds - this suggests the function is hanging`);
    } else {
      console.log(`💥 Timeout test exception:`, err.message);
    }
  }

  // Test 3: Check for potential hanging issues with shorter timeout
  console.log('\n3️⃣ Testing with 5-second timeout (hanging detection)...');
  try {
    const startTime = Date.now();

    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => {
        reject(new Error('SHORT_TIMEOUT'));
      }, 5 * 1000);
    });

    const analysisPromise = supabase.functions.invoke('spiritual-analysis', {
      body: testData
    });

    const { data, error } = await Promise.race([analysisPromise, timeoutPromise]);
    const duration = Date.now() - startTime;

    if (error) {
      console.log(`❌ Short timeout test failed (${duration}ms):`, error.message);
    } else if (data && data.success) {
      console.log(`✅ Short timeout test succeeded (${duration}ms)`);
    } else {
      console.log(`⚠️ Short timeout test returned unexpected response (${duration}ms):`, data);
    }
  } catch (err) {
    if (err.message === 'SHORT_TIMEOUT') {
      console.log(`⏰ Function is taking longer than 5 seconds - likely hanging or slow`);
    } else {
      console.log(`💥 Short timeout test exception:`, err.message);
    }
  }

  console.log('\n📊 Integration test complete');
}

testFrontendIntegration().catch(console.error);