'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { formatCurrency, formatDate, PAYMENT_STATUS_LABELS, BOOKING_STATUS_LABELS } from '@/lib/utils';
import type { Payment } from '@/lib/types';
import { CreditCard, CheckCircle, XCircle, Clock } from 'lucide-react';
import Link from 'next/link';

export default function AccountingDashboard() {
  const supabase = createClient();
  const [payments, setPayments] = useState<Payment[]>([]);
  const [stats, setStats] = useState({ pending: 0, verified: 0, rejected: 0 });

  useEffect(() => { loadData(); }, []);

  async function loadData() {
    const { data } = await supabase
      .from('payments')
      .select('*, booking:bookings(*, unit:units(*), consumer:profiles(*))')
      .order('created_at', { ascending: false })
      .limit(20);

    if (data) {
      setPayments(data);
      setStats({
        pending: data.filter((p) => p.status === 'pending').length,
        verified: data.filter((p) => p.status === 'verified').length,
        rejected: data.filter((p) => p.status === 'rejected').length,
      });
    }
  }

  async function verifyPayment(paymentId: string, bookingId: string, approved: boolean) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    await supabase.from('payments').update({
      status: approved ? 'verified' : 'rejected',
      verified_by: user.id,
      verified_at: new Date().toISOString(),
      rejection_reason: approved ? null : 'Bukti pembayaran tidak valid',
    }).eq('id', paymentId);

    if (approved) {
      await supabase.from('bookings').update({
        status: 'payment_verified',
      }).eq('id', bookingId);

      // Move to documents_pending after payment verified
      setTimeout(async () => {
        await supabase.from('bookings').update({
          status: 'documents_pending',
        }).eq('id', bookingId);
      }, 100);
    }

    loadData();
  }

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div>
        <h1 className="text-2xl font-bold text-ocean-900">Dashboard Accounting</h1>
        <p className="text-ocean-600">Verifikasi pembayaran booking fee konsumen</p>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        {[
          { label: 'Menunggu Verifikasi', value: stats.pending, icon: Clock, color: 'text-amber-500' },
          { label: 'Terverifikasi', value: stats.verified, icon: CheckCircle, color: 'text-green-500' },
          { label: 'Ditolak', value: stats.rejected, icon: XCircle, color: 'text-red-500' },
        ].map((stat) => (
          <Card key={stat.label}>
            <div className="flex items-center gap-3">
              <stat.icon className={`w-8 h-8 ${stat.color}`} />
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
            <div className="flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-ocean-500" />
              <CardTitle>Pembayaran Terbaru</CardTitle>
            </div>
            <Link href="/dashboard/accounting/payments">
              <Button variant="ghost" size="sm">Lihat Semua</Button>
            </Link>
          </div>
        </CardHeader>
        <div className="space-y-3">
          {payments.length === 0 ? (
            <p className="text-sm text-ocean-500 text-center py-6">Belum ada pembayaran</p>
          ) : (
            payments.map((payment) => (
              <div key={payment.id} className="glass rounded-xl p-4">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <p className="font-medium text-ocean-900">
                      {(payment.booking as Payment['booking'] & { consumer?: { full_name: string } })?.consumer?.full_name}
                    </p>
                    <p className="text-sm text-ocean-600">
                      Unit {(payment.booking as Payment['booking'] & { unit?: { unit_number: string } })?.unit?.unit_number} — {formatCurrency(payment.amount)}
                    </p>
                    <p className="text-xs text-ocean-400">
                      {payment.method === 'bank_transfer' ? 'Transfer Bank' : 'QRIS'} — {formatDate(payment.created_at)}
                    </p>
                  </div>
                  <Badge status={payment.status} label={PAYMENT_STATUS_LABELS[payment.status]} />
                </div>
                {payment.status === 'pending' && (
                  <div className="flex gap-2">
                    {payment.proof_url && (
                      <a href={payment.proof_url} target="_blank" rel="noopener noreferrer">
                        <Button variant="secondary" size="sm">Lihat Bukti</Button>
                      </a>
                    )}
                    <Button variant="success" size="sm" onClick={() => verifyPayment(payment.id, payment.booking_id, true)}>
                      <CheckCircle className="w-4 h-4" /> Verifikasi
                    </Button>
                    <Button variant="danger" size="sm" onClick={() => verifyPayment(payment.id, payment.booking_id, false)}>
                      <XCircle className="w-4 h-4" /> Tolak
                    </Button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </Card>
    </div>
  );
}
