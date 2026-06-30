import { readFileSync } from 'fs';
import { resolve } from 'path';

function loadEnv() {
  const content = readFileSync(resolve('.env.local'), 'utf8');
  for (const line of content.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    process.env[trimmed.slice(0, eq)] = trimmed.slice(eq + 1);
  }
}

loadEnv();

const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const REF = 'bieajvtukrrtrlzlxvsj';

async function runQuery(query) {
  const res = await fetch(`https://api.supabase.com/v1/projects/${REF}/database/query`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${SERVICE_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ query }),
  });
  const text = await res.text();
  console.log('Status:', res.status);
  console.log('Body:', text.slice(0, 500));
  return res.ok;
}

const schema = readFileSync(resolve('supabase/schema.sql'), 'utf8');
const seed = readFileSync(resolve('supabase/seed.sql'), 'utf8');

console.log('Trying Management API...');
const testOk = await runQuery('SELECT 1 as ok');

if (testOk) {
  console.log('\nRunning schema...');
  await runQuery(schema);
  console.log('\nRunning seed...');
  await runQuery(seed);
} else {
  console.log('\nManagement API requires personal access token, not service role.');
  console.log('Alternative: run combined SQL manually in dashboard.');
}
