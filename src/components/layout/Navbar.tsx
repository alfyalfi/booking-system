'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/Button';
import { ROLE_LABELS } from '@/lib/utils';
import type { Profile } from '@/lib/types';
import { Home, LogOut, User } from 'lucide-react';

interface NavbarProps {
  profile?: Profile | null;
}

export function Navbar({ profile }: NavbarProps) {
  const router = useRouter();

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/');
    router.refresh();
  }

  return (
    <nav className="sticky top-0 z-50 glass-strong border-b border-white/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl ocean-gradient flex items-center justify-center shadow-lg shadow-ocean-500/20">
              <Home className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-bold text-ocean-900 text-lg">Alzafa</span>
              <span className="text-ocean-500 text-sm ml-1">Booking</span>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            {profile ? (
              <>
                <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl glass text-sm">
                  <User className="w-4 h-4 text-ocean-500" />
                  <span className="text-ocean-800 font-medium">{profile.full_name}</span>
                  <span className="text-ocean-400">|</span>
                  <span className="text-ocean-600">{ROLE_LABELS[profile.role]}</span>
                </div>
                <Button variant="ghost" size="sm" onClick={handleLogout}>
                  <LogOut className="w-4 h-4" />
                  <span className="hidden sm:inline">Keluar</span>
                </Button>
              </>
            ) : (
              <>
                <Link href="/login">
                  <Button variant="ghost" size="sm">Masuk</Button>
                </Link>
                <Link href="/register">
                  <Button size="sm">Daftar</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
