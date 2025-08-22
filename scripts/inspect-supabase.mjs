import fs from 'fs';
import path from 'path';
import { createClient } from '@supabase/supabase-js';

// Naive .env parser for KEY=VALUE lines (no export, ignores comments)
function loadEnv(file) {
  const envPath = path.resolve(process.cwd(), file);
  const out = {};
  if (!fs.existsSync(envPath)) return out;
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    if (!line || line.trim().startsWith('#')) continue;
    const idx = line.indexOf('=');
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim();
    const val = line.slice(idx + 1).trim();
    out[key] = val;
  }
  return out;
}

const env = {
  ...loadEnv('.env.local'),
  ...process.env,
};

const SUPABASE_URL = env.VITE_SUPABASE_URL || env.SUPABASE_URL;
const SERVICE_KEY = env.SUPABASE_SERVICE_ROLE_KEY || env.VITE_SUPABASE_ANON_KEY;

if (!SUPABASE_URL || !SERVICE_KEY) {
  console.error('Missing SUPABASE envs. Ensure VITE_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (or anon key) are set.');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SERVICE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const expected = {
  tables: [
    'user_profiles', 'app_users', 'couples', 'couple_members', 'consents',
    'assessments', 'questions', 'question_options', 'submissions', 'responses',
    'relationship_analysis', 'coaching_plans', 'coaching_tasks', 'partner_messages',
    'therapy_sessions', 'homework', 'document_attachments',
    'palmistry_submissions', 'astrology_birthdata', 'numerology_profiles'
  ],
  views: [
    'v_partner_domain_scores', 'v_couple_risk_index', 'v_couple_domain_gaps'
  ]
};

async function exists(name) {
  try {
    const { data, error, status } = await supabase.from(name).select('*').limit(1);
    if (error) {
      return { name, exists: false, error: error.message, status };
    }
    return { name, exists: true, sample: Array.isArray(data) ? data[0] : data };
  } catch (e) {
    return { name, exists: false, error: e?.message || String(e) };
  }
}

(async () => {
  const checks = [];
  for (const t of expected.tables) checks.push(await exists(t));
  for (const v of expected.views) checks.push(await exists(v));
  const summary = {
    project: SUPABASE_URL,
    ok: checks.filter(c => c.exists).map(c => c.name),
    missing: checks.filter(c => !c.exists).map(c => ({ name: c.name, error: c.error })),
  };
  console.log(JSON.stringify(summary, null, 2));
})();

