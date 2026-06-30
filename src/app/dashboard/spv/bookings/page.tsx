'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { formatCurrency, formatDate, BOOKING_STATUS_LABELS } from '@/lib/utils';
import type { Booking } from '@/lib/types';

export default function SpvBookingsPage() {
  const supabase = createClient();
  const [bookings, setBookings] = useState<Booking[]>([]);

  useEffect(() => { loadBookings(); }, []);

  async function loadBookings() {
    const { data } = await supabase
      .from('bookings')
      .select('*, unit:units(*, block:blocks(*, housing:housings(*))), consumer:profiles(*)')
      .order('created_at', { ascending: false });
    if (data) setBookings(data);
  }

  async function updateProgress(bookingId: string, progress: number) {
    const status = progress >= 100 ? 'ready_akad' : 'construction';
    await supabase.from('bookings').update({
      construction_progress: progress,
      status,
    }).eq('id', bookingId);
    loadBookings();
  }

  async function completeAkad(bookingId: string) {
    await supabase.from('bookings').update({
      status: 'akad_done',
      akad_date: new Date().toISOString().split('T')[0],
    }).eq('id', bookingId);
    loadBookings();
  }

  return (
    <div className="space-y-6 animate-fade-in-up">
      <h1 className="text-2xl font-bold text-ocean-900">Semua Booking</h1>
      <div className="space-y-4">
        {bookings.map((booking) => (
          <Card key={booking.id}>
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="font-semibold text-ocean-900">
                  {(booking as Booking & { consumer?: { full_name: string } }).consumer?.full_name}
                </p>
                <p className="text-sm text-ocean-600">
                  {booking.unit?.block?.housing?.name} — {booking.unit?.block?.name} — Unit {booking.unit?.unit_number}
                </p>
                <p className="text-sm font-medium text-ocean-800">{formatCurrency(booking.total_price)}</p>
                <p className="text-xs text-ocean-400">{formatDate(booking.created_at)}</p>
              </div>
              <Badge status={booking.status} label={BOOKING_STATUS_LABELS[booking.status]} />
            </div>

            {['construction', 'documents_verified'].includes(booking.status) && (
              <div className="space-y-3">
                <ProgressBar value={booking.construction_progress} />
                <div className="flex gap-2">
                  {[25, 50, 75, 100].map((p) => (
                    <Button key={p} size="sm" variant="secondary" onClick={() => updateProgress(booking.id, p)}>
                      {p}%
                    </Button>
                  ))}
                </div>
              </div>
            )}

            {booking.status === 'ready_akad' && (
              <Button variant="success" size="sm" onClick={() => completeAkad(booking.id)}>
                Tandai Akad Selesai
              </Button>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
}
