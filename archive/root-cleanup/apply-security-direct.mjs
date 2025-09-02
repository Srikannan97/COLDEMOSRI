import { createClient } from '@supabase/supabase-js';
import fs from 'fs';

const supabaseUrl = 'https://jfjxamnnmsleiozzuccj.supabase.co';
const serviceRoleKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpmanhhbW5ubXNsZWlvenp1Y2NqIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1NDAxNTI1MSwiZXhwIjoyMDY5NTkxMjUxfQ.a00jgw3TFpCw1-vH4mmMxAM_Nfi01_iAENMg3YElG7w';

async function applySecurityDirect() {
  console.log('🔐 Applying Security Hardening via Direct API...\n');
  
  const sql = fs.readFileSync('FINAL_SECURITY_HARDENING_FIXED.sql', 'utf8');
  
  // Use fetch to send SQL directly to the database
  const response = await fetch(`${supabaseUrl}/rest/v1/rpc`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'apikey': serviceRoleKey,
      'Authorization': `Bearer ${serviceRoleKey}`,
      'Prefer': 'return=representation'
    },
    body: JSON.stringify({
      query: sql
    })
  });
  
  if (!response.ok) {
    // Try alternative approach - use pg module directly
    console.log('⚠️  Direct RPC not available, using alternative method...\n');
    
    // Generate a curl command for manual execution
    const curlCommand = `curl -X POST '${supabaseUrl}/rest/v1/rpc' \\
  -H 'apikey: ${serviceRoleKey}' \\
  -H 'Authorization: Bearer ${serviceRoleKey}' \\
  -H 'Content-Type: application/json' \\
  -d @- <<'EOF'
{
  "query": ${JSON.stringify(sql)}
}
EOF`;
    
    console.log('📝 Manual Execution Instructions:');
    console.log('='.repeat(60));
    console.log('\nSince direct database access is limited, please apply the security');
    console.log('hardening script manually through the Supabase Dashboard:\n');
    console.log('1. Go to: https://supabase.com/dashboard/project/jfjxamnnmsleiozzuccj/sql');
    console.log('2. Click "New query"');
    console.log('3. Copy contents of FINAL_SECURITY_HARDENING_FIXED.sql');
    console.log('4. Paste into the SQL editor');
    console.log('5. Click "Run" button\n');
    console.log('This will add:');
    console.log('  ✅ Fixed policies for assessments and questions');
    console.log('  ✅ Audit logging capabilities');
    console.log('  ✅ Rate limiting functions');
    console.log('  ✅ GDPR compliance functions');
    console.log('  ✅ Session management');
    console.log('  ✅ Encryption functions\n');
    console.log('The script is safe to run multiple times - it uses IF NOT EXISTS');
    console.log('and DROP IF EXISTS clauses to handle existing objects.\n');
    console.log('='.repeat(60));
    
    // Save a simplified version for easier execution
    const simplifiedSQL = sql
      .split(/;\s*$/m)
      .filter(stmt => {
        const trimmed = stmt.trim();
        return trimmed.length > 0 && 
               !trimmed.startsWith('--') &&
               !trimmed.match(/^\s*DO\s+\$\$/);
      })
      .map(stmt => stmt.trim() + ';')
      .join('\n\n');
    
    fs.writeFileSync('security-hardening-simplified.sql', simplifiedSQL);
    console.log('\n📄 Also created: security-hardening-simplified.sql');
    console.log('   (A simplified version without validation blocks)\n');
  } else {
    console.log('✅ Security hardening applied successfully!');
  }
}

applySecurityDirect().catch(console.error);