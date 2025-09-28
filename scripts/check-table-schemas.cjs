const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://jfjxamnnmsleiozzuccj.supabase.co';
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpmanhhbW5ubXNsZWlvenp1Y2NqIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1NDAxNTI1MSwiZXhwIjoyMDY5NTkxMjUxfQ.a00jgw3TFpCw1-vH4mmMxAM_Nfi01_iAENMg3YElG7w';

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function checkTableSchemas() {
  console.log('🔍 Checking Table Schemas');
  console.log('========================');

  // Tables to check
  const tablesToCheck = [
    'palmistry_submissions',
    'document_attachments',
    'personal_predictions'
  ];

  for (const tableName of tablesToCheck) {
    console.log(`\n📊 Checking ${tableName} table schema...`);

    try {
      // Get a sample record to see the actual columns
      const { data, error } = await supabase
        .from(tableName)
        .select('*')
        .limit(1);

      if (error) {
        console.log(`❌ Error accessing ${tableName}:`, error.message);
        console.log('   Error code:', error.code);
      } else {
        console.log(`✅ ${tableName} accessible`);
        console.log(`   Records: ${data?.length || 0}`);

        if (data && data.length > 0) {
          console.log('   Sample record columns:', Object.keys(data[0]).join(', '));
        } else {
          console.log('   No records found - will try to identify columns via insertion test');

          // Try a minimal insert to see what columns are expected
          try {
            const { error: insertError } = await supabase
              .from(tableName)
              .insert({})
              .select()
              .single();

            if (insertError) {
              console.log('   Insert test error:', insertError.message);
              console.log('   Error code:', insertError.code);

              // Extract column names from error messages
              if (insertError.message.includes('null value in column')) {
                const match = insertError.message.match(/null value in column "([^"]+)"/);
                if (match) {
                  console.log(`   Required column identified: ${match[1]}`);
                }
              }
            }
          } catch (insertTestError) {
            console.log('   Insert test exception:', insertTestError.message);
          }
        }
      }
    } catch (err) {
      console.log(`💥 Exception checking ${tableName}:`, err.message);
    }
  }

  // Let's also check what the database thinks these tables contain
  console.log('\n🔍 Attempting to get table information from database...');

  try {
    // Try to get column information from information_schema
    const { data: columnInfo, error: columnError } = await supabase
      .rpc('sql', {
        query: `
          SELECT table_name, column_name, data_type, is_nullable
          FROM information_schema.columns
          WHERE table_name IN ('palmistry_submissions', 'document_attachments', 'personal_predictions')
          AND table_schema = 'public'
          ORDER BY table_name, ordinal_position;
        `
      });

    if (columnError) {
      console.log('⚠️ Could not get column info via RPC:', columnError.message);
    } else if (columnInfo && columnInfo.length > 0) {
      console.log('📋 Database column information:');

      const tableColumns = {};
      columnInfo.forEach(col => {
        if (!tableColumns[col.table_name]) {
          tableColumns[col.table_name] = [];
        }
        tableColumns[col.table_name].push(`${col.column_name} (${col.data_type}${col.is_nullable === 'YES' ? ', nullable' : ', required'})`);
      });

      Object.entries(tableColumns).forEach(([tableName, columns]) => {
        console.log(`\n   ${tableName}:`);
        columns.forEach(col => console.log(`     • ${col}`));
      });
    }
  } catch (err) {
    console.log('💥 Failed to get column information:', err.message);
  }

  // Try simple test inserts with minimal data to understand the schema
  console.log('\n🧪 Testing minimal inserts to understand required fields...');

  // Test palmistry_submissions
  console.log('\n   Testing palmistry_submissions...');
  try {
    const testUserId = '62d531db-4da4-4952-88fc-e1ce834a158c';

    const minimalPalmistry = {
      user_id: testUserId,
      couple_id: testUserId
    };

    const { data: palmistryResult, error: palmistryError } = await supabase
      .from('palmistry_submissions')
      .insert(minimalPalmistry)
      .select()
      .single();

    if (palmistryError) {
      console.log('   ❌ Minimal palmistry insert failed:', palmistryError.message);

      if (palmistryError.message.includes('null value in column')) {
        const requiredCols = palmistryError.message.match(/null value in column "([^"]+)"/g);
        if (requiredCols) {
          console.log('   Required columns:', requiredCols.map(m => m.match(/"([^"]+)"/)[1]).join(', '));
        }
      }
    } else {
      console.log('   ✅ Minimal palmistry insert succeeded');
      console.log('   Record columns:', Object.keys(palmistryResult).join(', '));

      // Clean up
      await supabase.from('palmistry_submissions').delete().eq('id', palmistryResult.id);
    }
  } catch (err) {
    console.log('   💥 Palmistry test exception:', err.message);
  }

  // Test document_attachments
  console.log('\n   Testing document_attachments...');
  try {
    const testUserId = '62d531db-4da4-4952-88fc-e1ce834a158c';

    const minimalDocument = {
      user_id: testUserId,
      couple_id: testUserId
    };

    const { data: documentResult, error: documentError } = await supabase
      .from('document_attachments')
      .insert(minimalDocument)
      .select()
      .single();

    if (documentError) {
      console.log('   ❌ Minimal document insert failed:', documentError.message);

      if (documentError.message.includes('null value in column')) {
        const requiredCols = documentError.message.match(/null value in column "([^"]+)"/g);
        if (requiredCols) {
          console.log('   Required columns:', requiredCols.map(m => m.match(/"([^"]+)"/)[1]).join(', '));
        }
      }
    } else {
      console.log('   ✅ Minimal document insert succeeded');
      console.log('   Record columns:', Object.keys(documentResult).join(', '));

      // Clean up
      await supabase.from('document_attachments').delete().eq('id', documentResult.id);
    }
  } catch (err) {
    console.log('   💥 Document test exception:', err.message);
  }

  console.log('\n📋 SCHEMA ANALYSIS COMPLETE');
  console.log('===========================');
  console.log('Use the information above to align the code with actual table schemas.');
}

checkTableSchemas().catch(console.error);