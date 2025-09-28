const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://jfjxamnnmsleiozzuccj.supabase.co';
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpmanhhbW5ubXNsZWlvenp1Y2NqIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1NDAxNTI1MSwiZXhwIjoyMDY5NTkxMjUxfQ.a00jgw3TFpCw1-vH4mmMxAM_Nfi01_iAENMg3YElG7w';

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function testDiagnosticFunction() {
  try {
    console.log('🧪 Testing diagnostic function...');

    const testPayload = {
      userId: 'test-user-123',
      analysisType: 'astrology',
      data: {
        birthDate: '1990-01-01',
        birthTime: '12:00',
        birthLocation: 'New York, NY'
      }
    };

    const { data, error } = await supabase.functions.invoke('test-spiritual', {
      body: testPayload
    });

    if (error) {
      console.log('❌ Test function error:', error.message);
      console.log('Full error:', error);
      return false;
    }

    if (data) {
      console.log('✅ Test function response:');
      console.log(JSON.stringify(data, null, 2));

      if (data.success) {
        console.log('🎉 DIAGNOSTIC PASSED! All systems working.');
        return true;
      } else {
        console.log('⚠️ DIAGNOSTIC FAILED:');
        console.log('Error:', data.error);
        return false;
      }
    }

    console.log('⚠️ No response data');
    return false;

  } catch (err) {
    console.error('💥 Unexpected error:', err.message);
    return false;
  }
}

async function main() {
  console.log('🚀 Edge Function Diagnostic Test');
  console.log('================================');
  console.log('');

  const result = await testDiagnosticFunction();

  console.log('');
  console.log('📊 DIAGNOSTIC RESULT:', result ? '✅ PASS' : '❌ FAIL');

  if (result) {
    console.log('');
    console.log('💡 The issue is likely in the main spiritual-analysis function code.');
    console.log('🔧 Recommendation: Review the spiritual-analysis function for bugs.');
  } else {
    console.log('');
    console.log('💡 The issue is with basic function setup or environment.');
    console.log('🔧 Check environment variables and function deployment.');
  }
}

main().catch(console.error);