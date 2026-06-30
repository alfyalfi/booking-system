'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { formatCurrency, formatDate, BOOKING_STATUS_LABELS } from '@/lib/utils';
import type { Booking } from '@/lib/types';

export default function MarketingBookingsPage() {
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

  return (
    <div className="space-y-6 animate-fade-in-up">
      <h1 className="text-2xl font-bold text-ocean-900">Semua Booking</h1>
      <div className="space-y-3">
        {bookings.map((booking) => (
          <Card key={booking.id}>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold text-ocean-900">
                  {(booking as Booking & { consumer?: { full_name: string } }).consumer?.full_name}
                </p>
                <p className="text-sm text-ocean-600">
                  {booking.unit?.block?.housing?.name} — {booking.unit?.block?.name} — Unit {booking.unit?.unit_number}
                </p>
                <p className="text-sm font-medium text-ocean-800 mt-1">{formatCurrency(booking.total_price)}</p>
                <p className="text-xs text-ocean-400">{formatDate(booking.created_at)}</p>
              </div>
              <Badge status={booking.status} label={BOOKING_STATUS_LABELS[booking.status]} />
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
