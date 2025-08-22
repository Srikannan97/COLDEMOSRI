import fs from 'fs';
import { createClient } from '@supabase/supabase-js';

const env = Object.fromEntries(
  fs.readFileSync('.env.local','utf8')
    .split(/\n/)
    .filter(l => l && l[0] !== '#' && l.includes('='))
    .map(l => {
      const i = l.indexOf('=');
      return [l.slice(0,i), l.slice(i+1)];
    })
);

const url = env.VITE_SUPABASE_URL;
const key = env.SUPABASE_SERVICE_ROLE_KEY || env.VITE_SUPABASE_ANON_KEY;
if (!url || !key) {
  console.error('Missing Supabase envs');
  process.exit(1);
}

const supabase = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });

(async () => {
  const { data: assessment, error: aerr } = await supabase
    .from('assessments')
    .select('id, title, version, is_active, created_at')
    .eq('is_active', true)
    .order('created_at', { ascending: false })
    .limit(1)
    .single();

  if (aerr || !assessment) {
    console.error('No active assessment found', aerr?.message);
    process.exit(0);
  }

  const { data: questions, error: qerr } = await supabase
    .from('questions')
    .select('id, domain, qtype, prompt, weight, required, position, question_options(*)')
    .eq('assessment_id', assessment.id)
    .order('position');

  if (qerr) {
    console.error('Questions fetch error', qerr.message);
    process.exit(1);
  }

  const out = { assessment, count: questions?.length || 0, domains: {}, questions };
  for (const q of questions || []) {
    out.domains[q.domain] = (out.domains[q.domain] || 0) + 1;
  }
  console.log(JSON.stringify(out, null, 2));
})();

