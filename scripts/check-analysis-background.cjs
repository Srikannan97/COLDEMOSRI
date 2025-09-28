const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://jfjxamnnmsleiozzuccj.supabase.co';
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpmanhhbW5ubXNsZWlvenpjY2oiLCJyb2xlIjoic2VydmljZV9yb2xlIiwiaWF0IjoxNzI1MzkxNTQ3LCJleHAiOjIwNDA5Njc1NDd9.J9Zz4CbO-0LkF8qpTKADDagEZB9rB_xYfaNOVpPaJ4Y';

// Use service role to bypass RLS for debugging
const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function checkStuckAnalyses() {
  try {
    console.log('🔍 Checking for stuck analyses...');

    // Get analyses that have been processing for more than 10 minutes
    const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000).toISOString();

    const { data: stuckAnalyses, error } = await supabase
      .from('ai_analysis_status')
      .select('*')
      .eq('status', 'processing')
      .lt('processing_started_at', tenMinutesAgo);

    if (error) {
      console.error('❌ Error checking stuck analyses:', error);
      return;
    }

    if (!stuckAnalyses || stuckAnalyses.length === 0) {
      console.log('✅ No stuck analyses found');
      return;
    }

    console.log(`⚠️  Found ${stuckAnalyses.length} potentially stuck analyses:`);
    console.log('');

    for (const analysis of stuckAnalyses) {
      const duration = Math.round(
        (new Date() - new Date(analysis.processing_started_at)) / 1000 / 60
      );

      console.log(`--- Analysis ${analysis.id} ---`);
      console.log(`User ID: ${analysis.user_id}`);
      console.log(`Type: ${analysis.analysis_type}`);
      console.log(`Status: ${analysis.status}`);
      console.log(`Processing Duration: ${duration} minutes`);
      console.log(`Progress: ${analysis.progress_percentage}%`);
      console.log(`Started: ${new Date(analysis.processing_started_at).toLocaleString()}`);
      console.log('');

      // Mark as failed if stuck for more than 20 minutes
      if (duration > 20) {
        console.log(`🚨 Marking analysis ${analysis.id} as failed (stuck for ${duration} minutes)`);

        const { error: updateError } = await supabase
          .from('ai_analysis_status')
          .update({
            status: 'failed',
            error_message: `Analysis timed out after ${duration} minutes`,
            updated_at: new Date().toISOString()
          })
          .eq('id', analysis.id);

        if (updateError) {
          console.error('❌ Failed to update stuck analysis:', updateError);
        } else {
          console.log('✅ Successfully marked as failed');
        }
      }
    }

  } catch (err) {
    console.error('💥 Unexpected error:', err);
  }
}

async function main() {
  console.log('🚀 HeartConnect Stuck Analysis Checker');
  console.log('=======================================');
  console.log('');

  await checkStuckAnalyses();
}

main().catch(console.error);