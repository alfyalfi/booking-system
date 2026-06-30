import pg from 'pg';
import { readFileSync } from 'fs';
import { resolve } from 'path';

const { Client } = pg;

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

const REF = 'bieajvtukrrtrlzlxvsj';
const password = process.env.SUPABASE_DB_PASSWORD;

if (!password) {
  console.log('SUPABASE_DB_PASSWORD not set in .env.local');
  console.log('Get it from: Supabase Dashboard > Project Settings > Database > Database password');
  process.exit(1);
}

const client = new Client({
  host: `db.${REF}.supabase.co`,
  port: 5432,
  database: 'postgres',
  user: 'postgres',
  password,
  ssl: { rejectUnauthorized: false },
});

async function main() {
  await client.connect();
  console.log('Connected to database');

  const schema = readFileSync(resolve('supabase/schema.sql'), 'utf8');
  const seed = readFileSync(resolve('supabase/seed.sql'), 'utf8');
  const storage = readFileSync(resolve('supabase/storage.sql'), 'utf8');

  console.log('Running schema...');
  await client.query(schema);
  console.log('Running seed...');
  await client.query(seed);
  console.log('Running storage policies...');
  await client.query(storage);

  console.log('✓ Database setup complete!');
  await client.end();
}

main().catch((err) => {
  console.error('Setup failed:', err.message);
  process.exit(1);
});
