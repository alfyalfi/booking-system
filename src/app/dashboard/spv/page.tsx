'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ProgressBar } from '@/components/ui/ProgressBar';
import {
  formatCurrency, formatDate, BOOKING_STATUS_LABELS, DOCUMENT_STATUS_LABELS,
} from '@/lib/utils';
import type { Booking, Document } from '@/lib/types';
import { FileCheck, CheckCircle, XCircle, Building } from 'lucide-react';
import Link from 'next/link';

export default function SpvDashboard() {
  const supabase = createClient();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [stats, setStats] = useState({ pendingDocs: 0, verifiedDocs: 0, readyAkad: 0 });

  useEffect(() => { loadData(); }, []);

  async function loadData() {
    const { data } = await supabase
      .from('bookings')
      .select('*, unit:units(*, block:blocks(*)), consumer:profiles(*), documents(*, document_type:document_types(*))')
      .in('status', ['documents_pending', 'documents_verified', 'construction', 'ready_akad'])
      .order('created_at', { ascending: false });

    if (data) {
      setBookings(data);
      setStats({
        pendingDocs: data.filter((b) => b.status === 'documents_pending').length,
        verifiedDocs: data.filter((b) => b.status === 'documents_verified').length,
        readyAkad: data.filter((b) => b.status === 'ready_akad').length,
      });
    }
  }

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div>
        <h1 className="text-2xl font-bold text-ocean-900">Dashboard Supervisor</h1>
        <p className="text-ocean-600">Verifikasi berkas dan pantau progress pembangunan</p>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        {[
          { label: 'Berkas Pending', value: stats.pendingDocs, icon: FileCheck },
          { label: 'Berkas Terverifikasi', value: stats.verifiedDocs, icon: CheckCircle },
          { label: 'Siap Akad', value: stats.readyAkad, icon: Building },
        ].map((stat) => (
          <Card key={stat.label}>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl ocean-gradient flex items-center justify-center">
                <stat.icon className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold text-ocean-900">{stat.value}</p>
                <p className="text-xs text-ocean-500">{stat.label}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Booking Perlu Verifikasi Berkas</CardTitle>
            <Link href="/dashboard/spv/documents">
              <Button variant="ghost" size="sm">Lihat Semua Berkas</Button>
            </Link>
          </div>
        </CardHeader>
        <div className="space-y-4">
          {bookings.filter((b) => b.status === 'documents_pending').map((booking) => {
            const docs = booking.documents || [];
            const verified = docs.filter((d) => d.status === 'verified').length;
            const total = docs.length;

            return (
              <div key={booking.id} className="glass rounded-xl p-4">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <p className="font-medium text-ocean-900">
                      {(booking as Booking & { consumer?: { full_name: string } }).consumer?.full_name}
                    </p>
                    <p className="text-sm text-ocean-500">
                      Unit {booking.unit?.unit_number} — {booking.unit?.block?.name}
                    </p>
                  </div>
                  <Badge status={booking.status} label={BOOKING_STATUS_LABELS[booking.status]} />
                </div>
                <div className="flex items-center gap-2 mb-2">
                  <div className="flex-1 h-2 rounded-full bg-white/50">
                    <div
                      className="h-full rounded-full ocean-gradient"
                      style={{ width: `${total > 0 ? (verified / total) * 100 : 0}%` }}
                    />
                  </div>
                  <span className="text-xs text-ocean-600">{verified}/{total}</span>
                </div>
                <Link href={`/dashboard/spv/documents?booking=${booking.id}`}>
                  <Button size="sm" variant="secondary">Verifikasi Berkas</Button>
                </Link>
              </div>
            );
          })}
          {bookings.filter((b) => b.status === 'documents_pending').length === 0 && (
            <p className="text-sm text-ocean-500 text-center py-6">Tidak ada berkas yang perlu diverifikasi</p>
          )}
        </div>
      </Card>

      {/* Construction progress */}
      <Card>
        <CardHeader>
          <CardTitle>Progress Pembangunan</CardTitle>
        </CardHeader>
        <div className="space-y-4">
          {bookings.filter((b) => ['construction', 'documents_verified'].includes(b.status)).map((booking) => (
            <div key={booking.id} className="glass rounded-xl p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="font-medium text-ocean-900">
                  Unit {booking.unit?.unit_number} — {(booking as Booking & { consumer?: { full_name: string } }).consumer?.full_name}
                </p>
                <Badge status={booking.status} label={BOOKING_STATUS_LABELS[booking.status]} />
              </div>
              <ProgressBar value={booking.construction_progress} />
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
