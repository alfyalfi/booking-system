import pg from 'pg';
import { readFileSync } from 'fs';
import { resolve } from 'path';

const { Client } = pg;
const REF = 'bieajvtukrrtrlzlxvsj';

function loadEnv() {
  try {
    const content = readFileSync(resolve('.env.local'), 'utf8');
    for (const line of content.split('\n')) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eq = trimmed.indexOf('=');
      if (eq === -1) continue;
      process.env[trimmed.slice(0, eq)] = trimmed.slice(eq + 1);
    }
  } catch {
    // ignore
  }
}

loadEnv();

const password = process.env.SUPABASE_DB_PASSWORD;
if (!password) {
  console.error('Set SUPABASE_DB_PASSWORD in .env.local');
  process.exit(1);
}

const client = new Client({
  host: `aws-0-ap-southeast-1.pooler.supabase.com`,
  port: 6543,
  database: 'postgres',
  user: `postgres.${REF}`,
  password,
  ssl: { rejectUnauthorized: false },
});

const fixSql = readFileSync(resolve('supabase/fix-auth.sql'), 'utf8');

async function main() {
  await client.connect();
  console.log('Connected — applying auth fix...');
  await client.query(fixSql);
  console.log('✓ Auth trigger fixed');
  await client.end();
}

main().catch((e) => {
  console.error('Failed:', e.message);
  process.exit(1);
});
