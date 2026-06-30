import { redirect } from 'next/navigation';
import { createClient, getProfile } from '@/lib/supabase/server';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Button } from '@/components/ui/Button';
import {
  formatCurrency, formatDate, BOOKING_STATUS_LABELS, DOCUMENT_STATUS_LABELS,
} from '@/lib/utils';
import Link from 'next/link';
import { BookOpen, FileText, CreditCard } from 'lucide-react';
import type { Booking, Payment, Document } from '@/lib/types';

export default async function ConsumerDashboard() {
  const profile = await getProfile();
  if (!profile || profile.role !== 'consumer') redirect('/dashboard');

  const supabase = await createClient();

  const { data: bookings } = await supabase
    .from('bookings')
    .select(`
      *,
      unit:units(*, block:blocks(*, housing:housings(*))),
      payments(*),
      documents(*, document_type:document_types(*))
    `)
    .eq('consumer_id', profile.id)
    .order('created_at', { ascending: false });

  const activeBooking = bookings?.find(
    (b) => !['akad_done', 'cancelled'].includes(b.status)
  );

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div>
        <h1 className="text-2xl font-bold text-ocean-900">Halo, {profile.full_name}!</h1>
        <p className="text-ocean-600">Pantau progress booking dan kelengkapan berkas Anda</p>
      </div>

      {!activeBooking ? (
        <Card className="text-center py-12">
          <BookOpen className="w-12 h-12 text-ocean-400 mx-auto mb-4" />
          <h3 className="font-semibold text-ocean-900 mb-2">Belum Ada Booking Aktif</h3>
          <p className="text-ocean-600 text-sm mb-6">Mulai booking unit perumahan subsidi sekarang</p>
          <Link href="/booking">
            <Button>Mulai Booking Baru</Button>
          </Link>
        </Card>
      ) : (
        <>
          {/* Booking Overview */}
          <Card>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle>
                    {activeBooking.unit?.block?.housing?.name}
                  </CardTitle>
                  <CardDescription>
                    {activeBooking.unit?.block?.name} — Unit {activeBooking.unit?.unit_number} ({activeBooking.unit?.unit_type})
                  </CardDescription>
                </div>
                <Badge
                  status={activeBooking.status}
                  label={BOOKING_STATUS_LABELS[activeBooking.status]}
                />
              </div>
            </CardHeader>

            <div className="grid sm:grid-cols-3 gap-4 mb-6">
              <div className="glass rounded-xl p-4">
                <p className="text-xs text-ocean-500 mb-1">Total Harga</p>
                <p className="font-bold text-ocean-900">{formatCurrency(activeBooking.total_price)}</p>
              </div>
              <div className="glass rounded-xl p-4">
                <p className="text-xs text-ocean-500 mb-1">Booking Fee</p>
                <p className="font-bold text-ocean-900">{formatCurrency(activeBooking.booking_fee)}</p>
              </div>
              <div className="glass rounded-xl p-4">
                <p className="text-xs text-ocean-500 mb-1">DP (10%)</p>
                <p className="font-bold text-ocean-900">{formatCurrency(activeBooking.dp_amount)}</p>
              </div>
            </div>

            {['construction', 'documents_verified', 'ready_akad'].includes(activeBooking.status) && (
              <ProgressBar value={activeBooking.construction_progress} className="mb-4" />
            )}

            <p className="text-xs text-ocean-500">
              Booking dibuat: {formatDate(activeBooking.created_at)}
            </p>
          </Card>

          {/* Payment Status */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-ocean-500" />
                <CardTitle>Status Pembayaran</CardTitle>
              </div>
            </CardHeader>
            {activeBooking.payments?.length ? (
              <div className="space-y-3">
                {activeBooking.payments.map((payment: Payment) => (
                  <div key={payment.id} className="flex items-center justify-between glass rounded-xl p-4">
                    <div>
                      <p className="font-medium text-ocean-900">{formatCurrency(payment.amount)}</p>
                      <p className="text-xs text-ocean-500">
                        {payment.method === 'bank_transfer' ? 'Transfer Bank' : 'QRIS'} — {formatDate(payment.created_at)}
                      </p>
                    </div>
                    <Badge status={payment.status} label={DOCUMENT_STATUS_LABELS[payment.status] || payment.status} />
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-ocean-500">Belum ada pembayaran</p>
            )}
          </Card>

          {/* Documents */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-ocean-500" />
                <CardTitle>Kelengkapan Berkas</CardTitle>
              </div>
              <CardDescription>
                {activeBooking.documents?.filter((d: Document) => d.status === 'verified').length || 0} dari{' '}
                {activeBooking.documents?.length || 0} berkas terverifikasi
              </CardDescription>
            </CardHeader>
            <div className="space-y-2">
              {activeBooking.documents
                ?.sort((a: Document, b: Document) => (a.document_type?.sort_order || 0) - (b.document_type?.sort_order || 0))
                .map((doc: Document) => (
                  <div key={doc.id} className="flex items-center justify-between py-2 px-3 rounded-lg hover:bg-white/30">
                    <div className="flex items-center gap-3">
                      <div className={`w-2 h-2 rounded-full ${
                        doc.status === 'verified' ? 'bg-green-500' :
                        doc.status === 'submitted' ? 'bg-blue-500' :
                        doc.status === 'rejected' ? 'bg-red-500' : 'bg-gray-300'
                      }`} />
                      <span className="text-sm text-ocean-800">{doc.document_type?.name}</span>
                      {doc.document_type?.is_required && (
                        <span className="text-xs text-red-400">*</span>
                      )}
                    </div>
                    <Badge status={doc.status} label={DOCUMENT_STATUS_LABELS[doc.status]} />
                  </div>
                ))}
            </div>
          </Card>

          {/* Timeline */}
          <Card>
            <CardHeader>
              <CardTitle>Timeline Progress</CardTitle>
            </CardHeader>
            <div className="space-y-4">
              {[
                { status: 'payment_verified', label: 'Pembayaran Terverifikasi' },
                { status: 'documents_verified', label: 'Berkas Lengkap & Terverifikasi' },
                { status: 'construction', label: 'Pembangunan Rumah' },
                { status: 'ready_akad', label: 'Siap Akad' },
                { status: 'akad_done', label: 'Akad Selesai' },
              ].map((item, i) => {
                const statusOrder = ['draft', 'pending_payment', 'payment_submitted', 'payment_verified', 'documents_pending', 'documents_verified', 'construction', 'ready_akad', 'akad_done'];
                const currentIdx = statusOrder.indexOf(activeBooking.status);
                const itemIdx = statusOrder.indexOf(item.status);
                const isDone = currentIdx >= itemIdx;
                const isCurrent = currentIdx === itemIdx;

                return (
                  <div key={item.status} className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                      isDone ? 'ocean-gradient text-white' : 'glass text-ocean-400'
                    } ${isCurrent ? 'ring-2 ring-ocean-400 ring-offset-2' : ''}`}>
                      {i + 1}
                    </div>
                    <span className={`text-sm ${isDone ? 'text-ocean-800 font-medium' : 'text-ocean-400'}`}>
                      {item.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </Card>
        </>
      )}

      {bookings && bookings.length > 1 && (
        <Card>
          <CardHeader>
            <CardTitle>Riwayat Booking</CardTitle>
          </CardHeader>
          <div className="space-y-2">
            {bookings.filter((b: Booking) => b.id !== activeBooking?.id).map((b: Booking) => (
              <div key={b.id} className="flex items-center justify-between py-2">
                <span className="text-sm text-ocean-700">
                  Unit {b.unit?.unit_number} — {formatDate(b.created_at)}
                </span>
                <Badge status={b.status} label={BOOKING_STATUS_LABELS[b.status]} />
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
