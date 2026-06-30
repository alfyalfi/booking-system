import { redirect } from 'next/navigation';
import { getProfile } from '@/lib/supabase/server';
import { ROLE_DASHBOARD_PATH } from '@/lib/utils';

export default async function DashboardPage() {
  const profile = await getProfile();

  if (!profile) {
    redirect('/login');
  }

  if (!profile.is_active && profile.role === 'consumer') {
    redirect('/login?message=akad_done');
  }

  const path = ROLE_DASHBOARD_PATH[profile.role] || '/dashboard/consumer';
  redirect(path);
}
