import fs from 'fs';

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
const anon = env.VITE_SUPABASE_ANON_KEY;

const endpoints = ['therapy-portal-operations','secure-operations','send-contact-email'];

(async () => {
  for (const fn of endpoints) {
    try {
      const res = await fetch(`${url}/functions/v1/${fn}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${anon}`
        },
        body: JSON.stringify({ ping: true })
      });
      const body = await res.text();
      console.log(`${fn}: ${res.status} ${res.statusText}`);
      console.log(body.slice(0, 200));
    } catch (e) {
      console.error(`${fn}: call failed`, e.message);
    }
  }
})();

