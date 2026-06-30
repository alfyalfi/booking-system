'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import type { UserRole } from '@/lib/types';
import {
  LayoutDashboard, Users, CreditCard, FileCheck, Home, BookOpen,
} from 'lucide-react';

const navItems: Record<UserRole, { href: string; label: string; icon: typeof Home }[]> = {
  consumer: [
    { href: '/dashboard/consumer', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/booking', label: 'Booking Baru', icon: BookOpen },
  ],
  marketing: [
    { href: '/dashboard/marketing', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/dashboard/marketing/leads', label: 'Calon Konsumen', icon: Users },
    { href: '/dashboard/marketing/bookings', label: 'Booking', icon: BookOpen },
  ],
  accounting: [
    { href: '/dashboard/accounting', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/dashboard/accounting/payments', label: 'Verifikasi Pembayaran', icon: CreditCard },
  ],
  spv: [
    { href: '/dashboard/spv', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/dashboard/spv/documents', label: 'Verifikasi Berkas', icon: FileCheck },
    { href: '/dashboard/spv/bookings', label: 'Semua Booking', icon: BookOpen },
  ],
};

interface SidebarProps {
  role: UserRole;
}

export function Sidebar({ role }: SidebarProps) {
  const pathname = usePathname();
  const items = navItems[role] || [];

  return (
    <aside className="w-64 shrink-0">
      <div className="glass rounded-2xl p-4 sticky top-24">
        <nav className="space-y-1">
          {items.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all',
                  isActive
                    ? 'ocean-gradient text-white shadow-md shadow-ocean-500/20'
                    : 'text-ocean-700 hover:bg-white/50'
                )}
              >
                <Icon className="w-5 h-5" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}
