const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://jfjxamnnmsleiozzuccj.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpmanhhbW5ubXNsZWlvenpjY2oiLCJyb2xlIjoiYW5vbiIsImlhdCI6MTcyNTM5MTU0NywiZXhwIjoyMDQwOTY3NTQ3fQ.FnpEGm0-mhVe1k8K26iO6t0Xaa3NZoNLb7cdhT0vOO4';

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkAnalysisStatus() {
  try {
    console.log('🔍 Checking analysis status...');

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
    }

  } catch (err) {
    console.error('💥 Unexpected error:', err);
  }
}

// Also check Edge Function status
async function checkEdgeFunctionStatus() {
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
    } else {
      console.log('✅ Edge Function is responsive');
    }
  } catch (err) {
    console.error('💥 Edge Function Test Error:', err.message);
  }
}

// Run checks
async function main() {
  console.log('🚀 HeartConnect Analysis Status Checker');
  console.log('=====================================');
  console.log('');

  await checkAnalysisStatus();
  console.log('');
  await checkEdgeFunctionStatus();
}

main().catch(console.error);