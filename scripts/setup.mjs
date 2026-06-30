import { readFileSync } from 'fs';
import { resolve } from 'path';

function loadEnv() {
  try {
    const envPath = resolve('.env.local');
    const content = readFileSync(envPath, 'utf8');
    for (const line of content.split('\n')) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eq = trimmed.indexOf('=');
      if (eq === -1) continue;
      const key = trimmed.slice(0, eq);
      const val = trimmed.slice(eq + 1);
      if (!process.env[key]) process.env[key] = val;
    }
  } catch {
    // ignore
  }
}

loadEnv();

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

async function main() {
  console.log('Testing Supabase connection...');

  const res = await fetch(`${SUPABASE_URL}/rest/v1/housings?select=id&limit=1`, {
    headers: {
      apikey: SERVICE_KEY,
      Authorization: `Bearer ${SERVICE_KEY}`,
    },
  });

  if (res.ok) {
    const data = await res.json();
    console.log('✓ Database ready — housings table exists');
    console.log('  Rows:', data.length > 0 ? 'seed data found' : 'empty (run seed.sql)');
  } else {
    const err = await res.text();
    if (err.includes('PGRST205') || err.includes('does not exist')) {
      console.log('✗ Tables not found — run schema.sql in Supabase SQL Editor');
      console.log('  https://supabase.com/dashboard/project/bieajvtukrrtrlzlxvsj/sql/new');
    } else {
      console.log('Response:', res.status, err);
    }
  }

  console.log('\nCreating storage buckets...');
  for (const bucket of ['payment-proofs', 'documents']) {
    const bucketRes = await fetch(`${SUPABASE_URL}/storage/v1/bucket`, {
      method: 'POST',
      headers: {
        apikey: SERVICE_KEY,
        Authorization: `Bearer ${SERVICE_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ id: bucket, name: bucket, public: false }),
    });
    if (bucketRes.ok) {
      console.log(`✓ Bucket "${bucket}" created`);
    } else {
      const bErr = await bucketRes.text();
      if (bErr.includes('already exists') || bErr.includes('Duplicate')) {
        console.log(`✓ Bucket "${bucket}" already exists`);
      } else {
        console.log(`  Bucket "${bucket}":`, bucketRes.status, bErr);
      }
    }
  }
}

main().catch(console.error);
