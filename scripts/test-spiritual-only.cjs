const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://jfjxamnnmsleiozzuccj.supabase.co';
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpmanhhbW5ubXNsZWlvenp1Y2NqIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1NDAxNTI1MSwiZXhwIjoyMDY5NTkxMjUxfQ.a00jgw3TFpCw1-vH4mmMxAM_Nfi01_iAENMg3YElG7w';

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function testSpiritualAnalysis() {
  console.log('🌟 Testing spiritual-analysis function specifically...');

  const payload = {
    userId: 'test-user-123',
    analysisType: 'astrology',
    data: {
      birthDate: '1990-01-01',
      birthTime: '12:00',
      birthLocation: 'New York, NY'
    }
  };

  try {
    console.log('📤 Sending request with payload:', JSON.stringify(payload, null, 2));

    const { data, error } = await supabase.functions.invoke('spiritual-analysis', {
      body: payload
    });

    if (error) {
      console.log('❌ Function Error:', error);
      console.log('   Error Message:', error.message);
      console.log('   Error Details:', JSON.stringify(error, null, 2));
      return false;
    }

    if (data) {
      console.log('✅ Function Response:', JSON.stringify(data, null, 2));

      if (data.success) {
        console.log('🎉 SPIRITUAL ANALYSIS WORKING!');
        return true;
      } else {
        console.log('⚠️ Function returned success: false');
        console.log('   Error details:', data.error);
        return false;
      }
    }

    console.log('❓ No response data received');
    return false;

  } catch (err) {
    console.error('💥 Unexpected error:', err.message);
    console.error('   Full error:', err);
    return false;
  }
}

testSpiritualAnalysis().then(success => {
  console.log('\n📊 RESULT:', success ? '✅ SUCCESS' : '❌ FAILED');
  process.exit(success ? 0 : 1);
});