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

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

const staff = [
  { email: 'marketing@alzafa.com', password: 'Alzafa123!', full_name: 'Admin Marketing', role: 'marketing' },
  { email: 'accounting@alzafa.com', password: 'Alzafa123!', full_name: 'Admin Accounting', role: 'accounting' },
  { email: 'spv@alzafa.com', password: 'Alzafa123!', full_name: 'Admin SPV', role: 'spv' },
];

async function createStaff() {
  console.log('Creating staff accounts...\n');

  for (const user of staff) {
    const res = await fetch(`${SUPABASE_URL}/auth/v1/admin/users`, {
      method: 'POST',
      headers: {
        apikey: SERVICE_KEY,
        Authorization: `Bearer ${SERVICE_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: user.email,
        password: user.password,
        email_confirm: true,
        user_metadata: {
          full_name: user.full_name,
          role: user.role,
        },
      }),
    });

    const body = await res.text();
    if (res.ok) {
      console.log(`✓ ${user.email} (${user.role})`);
    } else if (body.includes('already been registered') || body.includes('already exists')) {
      console.log(`✓ ${user.email} already exists`);
    } else {
      console.log(`✗ ${user.email}:`, res.status, body);
    }
  }

  console.log('\nStaff login credentials:');
  console.log('  Email: marketing@alzafa.com | accounting@alzafa.com | spv@alzafa.com');
  console.log('  Password: Alzafa123!');
}

createStaff().catch(console.error);
