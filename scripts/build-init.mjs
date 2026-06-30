import { readFileSync, writeFileSync } from 'fs';
import { resolve } from 'path';

const schema = readFileSync(resolve('supabase/schema.sql'), 'utf8');
const seed = readFileSync(resolve('supabase/seed.sql'), 'utf8');
const storage = readFileSync(resolve('supabase/storage.sql'), 'utf8');

const combined = `-- Alzafa Booking System — Full Init
-- Paste this entire file into Supabase SQL Editor and click Run
-- https://supabase.com/dashboard/project/bieajvtukrrtrlzlxvsj/sql/new

${schema}

-- ========== SEED DATA ==========

${seed}

-- ========== STORAGE POLICIES ==========

${storage}
`;

writeFileSync(resolve('supabase/init.sql'), combined);
console.log('Created supabase/init.sql (' + combined.length + ' bytes)');
