const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://jfjxamnnmsleiozzuccj.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpmanhhbW5ubXNsZWlvenp1Y2NqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQwMTUyNTEsImV4cCI6MjA2OTU5MTI1MX0.0hUoytXUMmknot5CDu-9EymlndBraAfBU-bLgGuEsb4';
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpmanhhbW5ubXNsZWlvenp1Y2NqIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1NDAxNTI1MSwiZXhwIjoyMDY5NTkxMjUxfQ.a00jgw3TFpCw1-vH4mmMxAM_Nfi01_iAENMg3YElG7w';

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function checkAnalysisStatus() {
  try {
    console.log('🔍 Checking current analysis status...');

    // Get all analysis status records
    const { data: analyses, error } = await supabase
      .from('ai_analysis_status')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('❌ Error fetching analysis status:', error);
      return;
    }

    if (!analyses || analyses.length === 0) {
      console.log('📭 No analysis records found');
      return;
    }

    console.log(`📊 Found ${analyses.length} analysis records:`);
    console.log('');

    analyses.forEach((analysis, index) => {
      console.log(`--- Analysis ${index + 1} ---`);
      console.log(`User ID: ${analysis.user_id}`);
      console.log(`Type: ${analysis.analysis_type}`);
      console.log(`Status: ${analysis.status}`);
      console.log(`Progress: ${analysis.progress_percentage}%`);
      console.log(`Created: ${new Date(analysis.created_at).toLocaleString()}`);
      console.log(`Updated: ${new Date(analysis.updated_at).toLocaleString()}`);

      if (analysis.processing_started_at) {
        const started = new Date(analysis.processing_started_at);
        const now = new Date();
        const duration = Math.round((now - started) / 1000 / 60); // minutes
        console.log(`Processing Duration: ${duration} minutes`);
      }

      if (analysis.error_message) {
        console.log(`❌ Error: ${analysis.error_message}`);
      }

      console.log('');
    });

    // Check for stuck analyses (processing for more than 10 minutes)
    const stuckAnalyses = analyses.filter(a => {
      if (a.status === 'processing' && a.processing_started_at) {
        const started = new Date(a.processing_started_at);
        const now = new Date();
        const duration = (now - started) / 1000 / 60; // minutes
        return duration > 10;
      }
      return false;
    });

    if (stuckAnalyses.length > 0) {
      console.log('⚠️  STUCK ANALYSES DETECTED:');
      stuckAnalyses.forEach(analysis => {
        const started = new Date(analysis.processing_started_at);
        const now = new Date();
        const duration = Math.round((now - started) / 1000 / 60);
        console.log(`- ${analysis.analysis_type} for user ${analysis.user_id} (${duration} minutes)`);
      });

      console.log('');
      console.log('🔧 RECOMMENDATION: Use retry button in the UI or run cleanup script');
    }

  } catch (err) {
    console.error('💥 Unexpected error:', err);
  }
}

// Also test Edge Function
async function testEdgeFunction() {
  try {
    console.log('🔍 Testing Edge Function connectivity...');

    const { data, error } = await supabase.functions.invoke('spiritual-analysis', {
      body: {
        userId: 'test-user-id',
        analysisType: 'test',
        data: { test: true }
      }
    });

    if (error) {
      console.log('❌ Edge Function Error:', error.message);

      if (error.message.includes('404')) {
        console.log('💡 Suggestion: Edge function may not be deployed');
      } else if (error.message.includes('Anthropic API key')) {
        console.log('💡 Suggestion: ANTHROPIC_API_KEY environment variable not set in Supabase');
      }
    } else {
      console.log('✅ Edge Function is responsive');
      if (data) {
        console.log('📄 Response:', JSON.stringify(data, null, 2));
      }
    }
  } catch (err) {
    console.error('💥 Edge Function Test Error:', err.message);
  }
}

async function main() {
  console.log('🚀 HeartConnect Analysis Status Checker');
  console.log('=====================================');
  console.log('');

  await checkAnalysisStatus();
  console.log('');
  await testEdgeFunction();
}

main().catch(console.error);