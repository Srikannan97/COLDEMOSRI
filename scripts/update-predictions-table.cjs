const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://jfjxamnnmsleiozzuccj.supabase.co';
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpmanhhbW5ubXNsZWlvenp1Y2NqIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1NDAxNTI1MSwiZXhwIjoyMDY5NTkxMjUxfQ.a00jgw3TFpCw1-vH4mmMxAM_Nfi01_iAENMg3YElG7w';

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function updatePredictionsTable() {
  console.log('🔧 Updating personal_predictions table structure...');

  // First, let's see what columns exist
  console.log('\n1️⃣ Checking current table structure...');
  try {
    const { data, error } = await supabase
      .from('personal_predictions')
      .select('*')
      .limit(1);

    if (error) {
      console.log('❌ Cannot access table:', error.message);
      return;
    }

    console.log('✅ Table accessible');
    console.log('Current record count:', data?.length || 0);
  } catch (err) {
    console.log('💥 Table access failed:', err.message);
    return;
  }

  // Add missing columns using SQL
  console.log('\n2️⃣ Adding missing columns...');

  const alterTableSQL = `
    -- Add category column if it doesn't exist
    DO $$ BEGIN
      IF NOT EXISTS (SELECT 1 FROM information_schema.columns
                     WHERE table_name = 'personal_predictions'
                     AND column_name = 'category') THEN
        ALTER TABLE personal_predictions
        ADD COLUMN category TEXT CHECK (category IN ('career', 'love', 'health', 'spiritual', 'financial', 'family'));
      END IF;
    END $$;

    -- Add prediction_type column if it doesn't exist
    DO $$ BEGIN
      IF NOT EXISTS (SELECT 1 FROM information_schema.columns
                     WHERE table_name = 'personal_predictions'
                     AND column_name = 'prediction_type') THEN
        ALTER TABLE personal_predictions
        ADD COLUMN prediction_type TEXT CHECK (prediction_type IN ('personal', 'relationship', 'compatibility', 'timing'));
      END IF;
    END $$;

    -- Add description column if it doesn't exist
    DO $$ BEGIN
      IF NOT EXISTS (SELECT 1 FROM information_schema.columns
                     WHERE table_name = 'personal_predictions'
                     AND column_name = 'description') THEN
        ALTER TABLE personal_predictions
        ADD COLUMN description TEXT;
      END IF;
    END $$;

    -- Add time_frame column if it doesn't exist
    DO $$ BEGIN
      IF NOT EXISTS (SELECT 1 FROM information_schema.columns
                     WHERE table_name = 'personal_predictions'
                     AND column_name = 'time_frame') THEN
        ALTER TABLE personal_predictions
        ADD COLUMN time_frame TEXT;
      END IF;
    END $$;

    -- Add source_analysis column if it doesn't exist
    DO $$ BEGIN
      IF NOT EXISTS (SELECT 1 FROM information_schema.columns
                     WHERE table_name = 'personal_predictions'
                     AND column_name = 'source_analysis') THEN
        ALTER TABLE personal_predictions
        ADD COLUMN source_analysis TEXT[];
      END IF;
    END $$;

    -- Add enhancement_history column if it doesn't exist
    DO $$ BEGIN
      IF NOT EXISTS (SELECT 1 FROM information_schema.columns
                     WHERE table_name = 'personal_predictions'
                     AND column_name = 'enhancement_history') THEN
        ALTER TABLE personal_predictions
        ADD COLUMN enhancement_history JSONB DEFAULT '[]'::jsonb;
      END IF;
    END $$;
  `;

  try {
    const { data, error } = await supabase.rpc('exec_sql', { sql: alterTableSQL });

    if (error) {
      console.log('❌ Failed to add columns via RPC:', error.message);
      console.log('Will try individual column additions...');

      // Try adding columns individually
      const columns = [
        { name: 'category', sql: `ALTER TABLE personal_predictions ADD COLUMN IF NOT EXISTS category TEXT CHECK (category IN ('career', 'love', 'health', 'spiritual', 'financial', 'family'));` },
        { name: 'prediction_type', sql: `ALTER TABLE personal_predictions ADD COLUMN IF NOT EXISTS prediction_type TEXT CHECK (prediction_type IN ('personal', 'relationship', 'compatibility', 'timing'));` },
        { name: 'description', sql: `ALTER TABLE personal_predictions ADD COLUMN IF NOT EXISTS description TEXT;` },
        { name: 'time_frame', sql: `ALTER TABLE personal_predictions ADD COLUMN IF NOT EXISTS time_frame TEXT;` },
        { name: 'source_analysis', sql: `ALTER TABLE personal_predictions ADD COLUMN IF NOT EXISTS source_analysis TEXT[];` },
        { name: 'enhancement_history', sql: `ALTER TABLE personal_predictions ADD COLUMN IF NOT EXISTS enhancement_history JSONB DEFAULT '[]'::jsonb;` }
      ];

      for (const column of columns) {
        try {
          await supabase.rpc('exec_sql', { sql: column.sql });
          console.log(`✅ Added ${column.name} column`);
        } catch (colError) {
          console.log(`⚠️ Could not add ${column.name}:`, colError.message);
        }
      }
    } else {
      console.log('✅ Table structure updated successfully');
    }
  } catch (err) {
    console.log('💥 Column addition failed:', err.message);
    return;
  }

  // Test the updated table structure
  console.log('\n3️⃣ Testing updated table structure...');
  try {
    const testPrediction = {
      user_id: '62d531db-4da4-4952-88fc-e1ce834a158c',
      couple_id: null,
      prediction_type: 'personal',
      category: 'love',
      description: 'A test prediction for validation',
      prediction_text: 'This is a test prediction to verify the updated table structure.',
      confidence_score: 0.85,
      time_frame: 'Test timeframe',
      source_analysis: ['astrology'],
      enhancement_history: []
    };

    const { data: insertResult, error: insertError } = await supabase
      .from('personal_predictions')
      .insert(testPrediction)
      .select()
      .single();

    if (insertError) {
      console.log('❌ Test insertion failed:', insertError.message);
      console.log('   Error details:', insertError);
    } else {
      console.log('✅ Test insertion successful');
      console.log('   Inserted prediction ID:', insertResult.id);
      console.log('   All required columns working!');

      // Clean up
      await supabase.from('personal_predictions').delete().eq('id', insertResult.id);
      console.log('✅ Test record cleaned up');
    }
  } catch (err) {
    console.log('💥 Test insertion exception:', err.message);
  }

  console.log('\n🎯 Table update complete! Ready for prediction generation.');
}

updatePredictionsTable().catch(console.error);