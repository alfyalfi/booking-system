'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { formatCurrency, formatDate, PAYMENT_STATUS_LABELS } from '@/lib/utils';
import type { Payment } from '@/lib/types';
import { CheckCircle, XCircle } from 'lucide-react';

export default function AccountingPaymentsPage() {
  const supabase = createClient();
  const [payments, setPayments] = useState<Payment[]>([]);
  const [filter, setFilter] = useState('pending');

  useEffect(() => { loadPayments(); }, [filter]);

  async function loadPayments() {
    let query = supabase
      .from('payments')
      .select('*, booking:bookings(*, unit:units(*, block:blocks(*)), consumer:profiles(*))')
      .order('created_at', { ascending: false });

    if (filter !== 'all') query = query.eq('status', filter);

    const { data } = await query;
    if (data) setPayments(data);
  }

  async function verifyPayment(paymentId: string, bookingId: string, approved: boolean) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    await supabase.from('payments').update({
      status: approved ? 'verified' : 'rejected',
      verified_by: user.id,
      verified_at: new Date().toISOString(),
    }).eq('id', paymentId);

    if (approved) {
      await supabase.from('bookings').update({ status: 'documents_pending' }).eq('id', bookingId);
    }

    loadPayments();
  }

  return (
    <div className="space-y-6 animate-fade-in-up">
      <h1 className="text-2xl font-bold text-ocean-900">Verifikasi Pembayaran</h1>

      <div className="flex gap-2">
        {['pending', 'verified', 'rejected', 'all'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium ${
              filter === f ? 'ocean-gradient text-white' : 'glass text-ocean-600'
            }`}
          >
            {f === 'all' ? 'Semua' : PAYMENT_STATUS_LABELS[f]}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {payments.map((payment) => (
          <Card key={payment.id}>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold text-ocean-900">
                  {(payment.booking as Payment['booking'] & { consumer?: { full_name: string } })?.consumer?.full_name}
                </p>
                <p className="text-sm text-ocean-600">
                  {(payment.booking as Payment['booking'] & { unit?: { unit_number: string; block?: { name: string } } })?.unit?.block?.name} — Unit{' '}
                  {(payment.booking as Payment['booking'] & { unit?: { unit_number: string } })?.unit?.unit_number}
                </p>
                <p className="font-medium text-ocean-800">{formatCurrency(payment.amount)}</p>
                <p className="text-xs text-ocean-400">{formatDate(payment.created_at)}</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge status={payment.status} label={PAYMENT_STATUS_LABELS[payment.status]} />
                {payment.status === 'pending' && (
                  <>
                    <Button variant="success" size="sm" onClick={() => verifyPayment(payment.id, payment.booking_id, true)}>
                      <CheckCircle className="w-4 h-4" />
                    </Button>
                    <Button variant="danger" size="sm" onClick={() => verifyPayment(payment.id, payment.booking_id, false)}>
                      <XCircle className="w-4 h-4" />
                    </Button>
                  </>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
