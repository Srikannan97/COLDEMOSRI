import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.VITE_SUPABASE_URL || 'https://nlmgrvnfhgqcatbtcvln.supabase.co';
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5sbWdydm5maGdxY2F0YnRjdmxuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MjU3ODg0MzMsImV4cCI6MjA0MTM2NDQzM30.Kp2mD0NnFdNZrMJyT6l_0eBbzGwGbj8AeRFybyeCCg4';

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkTables() {
  try {
    console.log('🔧 Checking database tables...');

    // Check user_spiritual_profiles table
    const { error: spiritualError } = await supabase.from('user_spiritual_profiles').select('id').limit(1);
    if (spiritualError && spiritualError.code === 'PGRST116') {
      console.log('❗ user_spiritual_profiles table does not exist');
    } else if (!spiritualError) {
      console.log('✅ user_spiritual_profiles table exists');
    } else {
      console.log('🔍 user_spiritual_profiles error:', spiritualError);
    }

    // Check consents table
    const { error: consentsError } = await supabase.from('consents').select('id').limit(1);
    if (consentsError && consentsError.code === 'PGRST116') {
      console.log('❗ consents table does not exist');
    } else if (!consentsError) {
      console.log('✅ consents table exists');
    } else {
      console.log('🔍 consents error:', consentsError);
    }

  } catch (error) {
    console.error('❌ Error checking tables:', error);
  }
}

checkTables().catch(console.error);