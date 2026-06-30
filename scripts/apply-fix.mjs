import pg from 'pg';
import { readFileSync } from 'fs';
import { resolve } from 'path';

const { Client } = pg;
const REF = 'bieajvtukrrtrlzlxvsj';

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

const passwords = [
  process.env.SUPABASE_DB_PASSWORD,
].filter(Boolean);

const hosts = [
  { host: `db.${REF}.supabase.co`, port: 5432, user: 'postgres' },
  { host: 'aws-0-ap-southeast-1.pooler.supabase.com', port: 6543, user: `postgres.${REF}` },
  { host: 'aws-0-ap-southeast-1.pooler.supabase.com', port: 5432, user: `postgres.${REF}` },
];

if (passwords.length === 0) {
  console.log('No SUPABASE_DB_PASSWORD — cannot auto-apply fix.');
  console.log('Run supabase/fix-auth.sql manually in SQL Editor.');
  process.exit(0);
}

const fixSql = readFileSync(resolve('supabase/fix-auth.sql'), 'utf8');

for (const password of passwords) {
  for (const cfg of hosts) {
    const client = new Client({ ...cfg, password, database: 'postgres', ssl: { rejectUnauthorized: false } });
    try {
      await client.connect();
      console.log(`Connected via ${cfg.host}:${cfg.port}`);
      await client.query(fixSql);
      console.log('✓ fix-auth.sql applied');
      await client.end();
      process.exit(0);
    } catch (e) {
      console.log(`Failed ${cfg.host}: ${e.message}`);
      try { await client.end(); } catch { /* ignore */ }
    }
  }
}

process.exit(1);
