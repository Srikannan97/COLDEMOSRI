const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://jfjxamnnmsleiozzuccj.supabase.co';
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpmanhhbW5ubXNsZWlvenp1Y2NqIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1NDAxNTI1MSwiZXhwIjoyMDY5NTkxMjUxfQ.a00jgw3TFpCw1-vH4mmMxAM_Nfi01_iAENMg3YElG7w';

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function testAnalysisType(analysisType, data) {
  console.log(`\n🌟 Testing ${analysisType} analysis...`);

  const payload = {
    userId: 'test-user-456',
    analysisType,
    data
  };

  const startTime = Date.now();

  try {
    console.log('📤 Sending request...');

    const { data: response, error } = await supabase.functions.invoke('spiritual-analysis', {
      body: payload
    });

    const duration = Date.now() - startTime;

    if (error) {
      console.log(`❌ Function Error (${duration}ms):`, error.message);
      return false;
    }

    if (response && response.success) {
      console.log(`✅ Success (${duration}ms)`);
      console.log(`   Analysis Type: ${response.analysisType}`);
      console.log(`   Message: ${response.message}`);
      console.log(`   Confidence: ${response.result?.confidence}%`);
      return true;
    } else {
      console.log(`⚠️ Failed (${duration}ms):`, response?.error?.message || 'Unknown error');
      return false;
    }

  } catch (err) {
    const duration = Date.now() - startTime;
    console.error(`💥 Exception (${duration}ms):`, err.message);
    return false;
  }
}

async function main() {
  console.log('🚀 Testing Both Analysis Types');
  console.log('===============================');

  // Test astrology
  const astrologySuccess = await testAnalysisType('astrology', {
    birthDate: '1990-01-01',
    birthTime: '12:00',
    birthLocation: 'New York, NY'
  });

  // Test numerology
  const numerologySuccess = await testAnalysisType('numerology', {
    birthDate: '1990-01-01',
    fullBirthName: 'John Michael Smith'
  });

  console.log('\n📊 RESULTS');
  console.log('===========');
  console.log(`Astrology: ${astrologySuccess ? '✅ WORKING' : '❌ FAILED'}`);
  console.log(`Numerology: ${numerologySuccess ? '✅ WORKING' : '❌ FAILED'}`);

  if (astrologySuccess && numerologySuccess) {
    console.log('🎉 BOTH ANALYSIS TYPES WORKING!');
  } else {
    console.log('⚠️ Some analysis types need debugging');
  }
}

main().catch(console.error);