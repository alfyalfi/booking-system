'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { DOCUMENT_STATUS_LABELS, BOOKING_STATUS_LABELS } from '@/lib/utils';
import type { Booking, Document } from '@/lib/types';
import { CheckCircle, XCircle, Upload } from 'lucide-react';

function DocumentsContent() {
  const supabase = createClient();
  const searchParams = useSearchParams();
  const bookingFilter = searchParams.get('booking');

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [selectedBooking, setSelectedBooking] = useState<string | null>(bookingFilter);

  useEffect(() => { loadBookings(); }, []);

  async function loadBookings() {
    const { data } = await supabase
      .from('bookings')
      .select('*, unit:units(*, block:blocks(*)), consumer:profiles(*), documents(*, document_type:document_types(*))')
      .in('status', ['documents_pending', 'documents_verified', 'construction', 'ready_akad'])
      .order('created_at', { ascending: false });

    if (data) {
      setBookings(data);
      if (bookingFilter && !selectedBooking) setSelectedBooking(bookingFilter);
    }
  }

  async function verifyDocument(docId: string, bookingId: string, approved: boolean) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    await supabase.from('documents').update({
      status: approved ? 'verified' : 'rejected',
      verified_by: user.id,
      verified_at: new Date().toISOString(),
      rejection_reason: approved ? null : 'Berkas tidak valid atau tidak lengkap',
    }).eq('id', docId);

    // Check if all required docs are verified
    const booking = bookings.find((b) => b.id === bookingId);
    if (booking) {
      const updatedDocs = booking.documents?.map((d) =>
        d.id === docId ? { ...d, status: approved ? 'verified' as const : 'rejected' as const } : d
      );
      const allRequiredVerified = updatedDocs?.every(
        (d) => !d.document_type?.is_required || d.status === 'verified'
      );

      if (allRequiredVerified) {
        await supabase.from('bookings').update({ status: 'documents_verified' }).eq('id', bookingId);
      }
    }

    loadBookings();
  }

  async function markDocumentSubmitted(docId: string) {
    await supabase.from('documents').update({ status: 'submitted' }).eq('id', docId);
    loadBookings();
  }

  const activeBooking = bookings.find((b) => b.id === selectedBooking);

  return (
    <div className="space-y-6 animate-fade-in-up">
      <h1 className="text-2xl font-bold text-ocean-900">Verifikasi Berkas</h1>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Booking list */}
        <div className="space-y-2">
          {bookings.map((booking) => {
            const docs = booking.documents || [];
            const verified = docs.filter((d) => d.status === 'verified').length;
            return (
              <button
                key={booking.id}
                onClick={() => setSelectedBooking(booking.id)}
                className={`w-full text-left p-4 rounded-xl transition-all ${
                  selectedBooking === booking.id ? 'ocean-gradient text-white' : 'glass hover:bg-white/50'
                }`}
              >
                <p className={`font-medium ${selectedBooking === booking.id ? 'text-white' : 'text-ocean-900'}`}>
                  {(booking as Booking & { consumer?: { full_name: string } }).consumer?.full_name}
                </p>
                <p className={`text-xs ${selectedBooking === booking.id ? 'text-white/80' : 'text-ocean-500'}`}>
                  Unit {booking.unit?.unit_number} — {verified}/{docs.length} berkas
                </p>
              </button>
            );
          })}
        </div>

        {/* Document details */}
        <div className="lg:col-span-2">
          {activeBooking ? (
            <Card>
              <CardHeader>
                <CardTitle>
                  Berkas — {(activeBooking as Booking & { consumer?: { full_name: string } }).consumer?.full_name}
                </CardTitle>
                <p className="text-sm text-ocean-500">
                  Unit {activeBooking.unit?.unit_number} — {activeBooking.unit?.block?.name}
                </p>
              </CardHeader>
              <div className="space-y-3">
                {activeBooking.documents
                  ?.sort((a, b) => (a.document_type?.sort_order || 0) - (b.document_type?.sort_order || 0))
                  .map((doc) => (
                    <div key={doc.id} className="glass rounded-xl p-4">
                      <div className="flex items-center justify-between mb-2">
                        <div>
                          <p className="font-medium text-ocean-900">
                            {doc.document_type?.name}
                            {doc.document_type?.is_required && <span className="text-red-400 ml-1">*</span>}
                          </p>
                          <p className="text-xs text-ocean-500">{doc.document_type?.description}</p>
                        </div>
                        <Badge status={doc.status} label={DOCUMENT_STATUS_LABELS[doc.status]} />
                      </div>
                      <div className="flex gap-2 mt-2">
                        {doc.status === 'pending' && (
                          <Button size="sm" variant="secondary" onClick={() => markDocumentSubmitted(doc.id)}>
                            <Upload className="w-4 h-4" /> Tandai Diterima (Fisik)
                          </Button>
                        )}
                        {['submitted', 'pending'].includes(doc.status) && (
                          <>
                            <Button size="sm" variant="success" onClick={() => verifyDocument(doc.id, activeBooking.id, true)}>
                              <CheckCircle className="w-4 h-4" /> Verifikasi
                            </Button>
                            <Button size="sm" variant="danger" onClick={() => verifyDocument(doc.id, activeBooking.id, false)}>
                              <XCircle className="w-4 h-4" /> Tolak
                            </Button>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
              </div>

              {activeBooking.status === 'documents_verified' && (
                <div className="mt-4 flex gap-2">
                  <Button onClick={async () => {
                    await supabase.from('bookings').update({
                      status: 'construction',
                      construction_progress: 10,
                    }).eq('id', activeBooking.id);
                    loadBookings();
                  }}>
                    Mulai Pembangunan
                  </Button>
                </div>
              )}
            </Card>
          ) : (
            <Card className="text-center py-12">
              <p className="text-ocean-500">Pilih booking untuk verifikasi berkas</p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

export default function SpvDocumentsPage() {
  return (
    <Suspense fallback={<div className="text-ocean-500">Loading...</div>}>
      <DocumentsContent />
    </Suspense>
  );
}
