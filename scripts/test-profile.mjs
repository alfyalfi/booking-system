import { readFileSync } from 'fs';
import { randomUUID } from 'crypto';

const env = readFileSync('.env.local', 'utf8');
const url = env.match(/NEXT_PUBLIC_SUPABASE_URL=(.+)/)?.[1];
const service = env.match(/SUPABASE_SERVICE_ROLE_KEY=(.+)/)?.[1];

const fakeId = randomUUID();
const insert = await fetch(`${url}/rest/v1/profiles`, {
  method: 'POST',
  headers: {
    apikey: service,
    Authorization: `Bearer ${service}`,
    'Content-Type': 'application/json',
    Prefer: 'return=representation',
  },
  body: JSON.stringify({ id: fakeId, full_name: 'Test', role: 'consumer' }),
});
console.log('Direct profile insert:', insert.status, await insert.text());

const insert2 = await fetch(`${url}/rest/v1/profiles`, {
  method: 'POST',
  headers: {
    apikey: service,
    Authorization: `Bearer ${service}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({ id: randomUUID(), full_name: 'Test2', role: 'invalid' }),
});
console.log('Invalid role insert:', insert2.status, await insert2.text());
