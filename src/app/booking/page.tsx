'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Navbar } from '@/components/layout/Navbar';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { formatCurrency, calculateBudget } from '@/lib/utils';
import type { Housing, Block, Unit } from '@/lib/types';
import {
  Home, MapPin, ChevronRight, ChevronLeft, Check, Building2, CreditCard, Upload,
} from 'lucide-react';

type Step = 'housing' | 'block' | 'unit' | 'budget' | 'payment' | 'done';

export default function BookingPage() {
  const router = useRouter();
  const supabase = createClient();

  const [step, setStep] = useState<Step>('housing');
  const [housings, setHousings] = useState<Housing[]>([]);
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [selectedHousing, setSelectedHousing] = useState<Housing | null>(null);
  const [selectedBlock, setSelectedBlock] = useState<Block | null>(null);
  const [selectedUnit, setSelectedUnit] = useState<Unit | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'bank_transfer' | 'qris'>('bank_transfer');
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [bookingId, setBookingId] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    async function init() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/login?redirect=/booking');
        return;
      }
      setUserId(user.id);

      const { data } = await supabase.from('housings').select('*').eq('is_active', true);
      if (data) setHousings(data);
    }
    init();
  }, [supabase, router]);

  async function selectHousing(housing: Housing) {
    setSelectedHousing(housing);
    const { data } = await supabase.from('blocks').select('*').eq('housing_id', housing.id);
    if (data) setBlocks(data);
    setStep('block');
  }

  async function selectBlock(block: Block) {
    setSelectedBlock(block);
    const { data } = await supabase
      .from('units')
      .select('*')
      .eq('block_id', block.id)
      .eq('status', 'available');
    if (data) setUnits(data);
    setStep('unit');
  }

  function selectUnit(unit: Unit) {
    setSelectedUnit(unit);
    setStep('budget');
  }

  async function confirmBooking() {
    if (!selectedUnit || !userId) return;
    setLoading(true);

    const budget = calculateBudget(selectedUnit.price);

    const { data: booking, error } = await supabase
      .from('bookings')
      .insert({
        consumer_id: userId,
        unit_id: selectedUnit.id,
        status: 'pending_payment',
        booking_fee: budget.bookingFee,
        dp_amount: budget.dpAmount,
        akad_fee: budget.akadFee,
        notary_fee: budget.notaryFee,
        admin_fee: budget.adminFee,
        total_price: budget.totalPrice,
      })
      .select()
      .single();

    if (error) {
      setLoading(false);
      alert('Gagal membuat booking: ' + error.message);
      return;
    }

    await supabase.from('units').update({ status: 'booked' }).eq('id', selectedUnit.id);

    // Create document placeholders
    const { data: docTypes } = await supabase.from('document_types').select('id');
    if (docTypes && booking) {
      await supabase.from('documents').insert(
        docTypes.map((dt) => ({
          booking_id: booking.id,
          document_type_id: dt.id,
          status: 'pending' as const,
        }))
      );
    }

    setBookingId(booking.id);
    setStep('payment');
    setLoading(false);
  }

  async function submitPayment() {
    if (!bookingId || !selectedUnit) return;
    setLoading(true);

    let proofUrl = null;
    if (proofFile) {
      const ext = proofFile.name.split('.').pop();
      const path = `${bookingId}/${Date.now()}.${ext}`;
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('payment-proofs')
        .upload(path, proofFile);

      if (!uploadError && uploadData) {
        const { data: urlData } = supabase.storage
          .from('payment-proofs')
          .getPublicUrl(uploadData.path);
        proofUrl = urlData.publicUrl;
      }
    }

    const budget = calculateBudget(selectedUnit.price);

    await supabase.from('payments').insert({
      booking_id: bookingId,
      amount: budget.bookingFee,
      method: paymentMethod,
      proof_url: proofUrl,
      status: 'pending',
    });

    await supabase
      .from('bookings')
      .update({ status: 'payment_submitted' })
      .eq('id', bookingId);

    setStep('done');
    setLoading(false);
  }

  const budget = selectedUnit ? calculateBudget(selectedUnit.price) : null;
  const steps: { key: Step; label: string }[] = [
    { key: 'housing', label: 'Perumahan' },
    { key: 'block', label: 'Blok' },
    { key: 'unit', label: 'Unit' },
    { key: 'budget', label: 'Budget' },
    { key: 'payment', label: 'Bayar' },
  ];

  const currentStepIndex = steps.findIndex((s) => s.key === step);

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-ocean-900 mb-2">Booking Unit Baru</h1>
        <p className="text-ocean-600 mb-8">Pilih unit dan lakukan pembayaran booking fee</p>

        {/* Step indicator */}
        {step !== 'done' && (
          <div className="flex items-center gap-2 mb-8 overflow-x-auto pb-2">
            {steps.map((s, i) => (
              <div key={s.key} className="flex items-center gap-2">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold shrink-0 ${
                    i <= currentStepIndex
                      ? 'ocean-gradient text-white'
                      : 'glass text-ocean-400'
                  }`}
                >
                  {i < currentStepIndex ? <Check className="w-4 h-4" /> : i + 1}
                </div>
                <span className={`text-sm whitespace-nowrap ${i <= currentStepIndex ? 'text-ocean-800 font-medium' : 'text-ocean-400'}`}>
                  {s.label}
                </span>
                {i < steps.length - 1 && <ChevronRight className="w-4 h-4 text-ocean-300 shrink-0" />}
              </div>
            ))}
          </div>
        )}

        {/* Step: Housing */}
        {step === 'housing' && (
          <div className="space-y-4 animate-fade-in-up">
            {housings.map((housing) => (
              <Card key={housing.id} hover className="cursor-pointer" onClick={() => selectHousing(housing)}>
                <div className="flex items-start gap-4">
                  <div className="w-16 h-16 rounded-xl ocean-gradient flex items-center justify-center shrink-0">
                    <Home className="w-8 h-8 text-white" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-ocean-900 text-lg">{housing.name}</h3>
                    <div className="flex items-center gap-1 text-sm text-ocean-500 mt-1">
                      <MapPin className="w-3.5 h-3.5" />
                      {housing.location}
                    </div>
                    <p className="text-sm text-ocean-600 mt-2">{housing.description}</p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-ocean-400 mt-2" />
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* Step: Block */}
        {step === 'block' && (
          <div className="animate-fade-in-up">
            <Button variant="ghost" size="sm" onClick={() => setStep('housing')} className="mb-4">
              <ChevronLeft className="w-4 h-4" /> Kembali
            </Button>
            <div className="grid sm:grid-cols-2 gap-4">
              {blocks.map((block) => (
                <Card key={block.id} hover className="cursor-pointer text-center" onClick={() => selectBlock(block)}>
                  <Building2 className="w-10 h-10 text-ocean-500 mx-auto mb-3" />
                  <h3 className="font-semibold text-ocean-900 text-lg">{block.name}</h3>
                  <p className="text-sm text-ocean-500 mt-1">{block.total_units} unit</p>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Step: Unit */}
        {step === 'unit' && (
          <div className="animate-fade-in-up">
            <Button variant="ghost" size="sm" onClick={() => setStep('block')} className="mb-4">
              <ChevronLeft className="w-4 h-4" /> Kembali
            </Button>
            {units.length === 0 ? (
              <Card className="text-center py-12">
                <p className="text-ocean-600">Tidak ada unit tersedia di blok ini.</p>
              </Card>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {units.map((unit) => (
                  <Card key={unit.id} hover className="cursor-pointer" onClick={() => selectUnit(unit)}>
                    <div className="flex items-center justify-between mb-3">
                      <span className="font-bold text-ocean-900 text-lg">{unit.unit_number}</span>
                      <Badge status="available" label="Tersedia" />
                    </div>
                    <p className="text-sm text-ocean-600">{unit.unit_type}</p>
                    <p className="font-semibold text-ocean-800 mt-2">{formatCurrency(unit.price)}</p>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Step: Budget */}
        {step === 'budget' && selectedUnit && budget && (
          <div className="animate-fade-in-up">
            <Button variant="ghost" size="sm" onClick={() => setStep('unit')} className="mb-4">
              <ChevronLeft className="w-4 h-4" /> Kembali
            </Button>
            <Card>
              <CardHeader>
                <CardTitle>Detail Budgeting</CardTitle>
                <CardDescription>
                  {selectedHousing?.name} — {selectedBlock?.name} — Unit {selectedUnit.unit_number}
                </CardDescription>
              </CardHeader>

              <div className="space-y-3">
                {[
                  { label: 'Harga Unit', value: budget.totalPrice, highlight: true },
                  { label: 'Booking Fee (Bayar Sekarang)', value: budget.bookingFee, highlight: true },
                  { label: 'DP (10%)', value: budget.dpAmount },
                  { label: 'Biaya Akad', value: budget.akadFee },
                  { label: 'Biaya Notaris', value: budget.notaryFee },
                  { label: 'Biaya Admin', value: budget.adminFee },
                ].map((item) => (
                  <div
                    key={item.label}
                    className={`flex justify-between py-2 ${item.highlight ? 'border-b border-ocean-100' : ''}`}
                  >
                    <span className={`text-sm ${item.highlight ? 'font-medium text-ocean-800' : 'text-ocean-600'}`}>
                      {item.label}
                    </span>
                    <span className={`text-sm ${item.highlight ? 'font-bold text-ocean-900' : 'text-ocean-700'}`}>
                      {formatCurrency(item.value)}
                    </span>
                  </div>
                ))}
                <div className="flex justify-between pt-3 border-t border-ocean-200">
                  <span className="font-medium text-ocean-800">Sisa Setelah DP</span>
                  <span className="font-bold text-ocean-900">{formatCurrency(budget.remainingAfterDp)}</span>
                </div>
              </div>

              <Button className="w-full mt-6" onClick={confirmBooking} loading={loading}>
                Konfirmasi & Lanjut Pembayaran
              </Button>
            </Card>
          </div>
        )}

        {/* Step: Payment */}
        {step === 'payment' && budget && (
          <div className="animate-fade-in-up">
            <Card>
              <CardHeader>
                <CardTitle>Pembayaran Booking Fee</CardTitle>
                <CardDescription>
                  Bayar {formatCurrency(budget.bookingFee)} untuk mengamankan unit Anda
                </CardDescription>
              </CardHeader>

              <div className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-3">
                  <button
                    onClick={() => setPaymentMethod('bank_transfer')}
                    className={`p-4 rounded-xl border-2 transition-all text-left ${
                      paymentMethod === 'bank_transfer'
                        ? 'border-ocean-500 bg-ocean-50/50'
                        : 'border-white/60 glass hover:bg-white/50'
                    }`}
                  >
                    <CreditCard className="w-6 h-6 text-ocean-500 mb-2" />
                    <div className="font-medium text-ocean-900">Transfer Bank</div>
                    <div className="text-xs text-ocean-500 mt-1">BCA / Mandiri / BNI</div>
                  </button>
                  <button
                    onClick={() => setPaymentMethod('qris')}
                    className={`p-4 rounded-xl border-2 transition-all text-left ${
                      paymentMethod === 'qris'
                        ? 'border-ocean-500 bg-ocean-50/50'
                        : 'border-white/60 glass hover:bg-white/50'
                    }`}
                  >
                    <div className="w-6 h-6 text-ocean-500 mb-2 font-bold text-sm">QR</div>
                    <div className="font-medium text-ocean-900">QRIS</div>
                    <div className="text-xs text-ocean-500 mt-1">Scan & bayar instant</div>
                  </button>
                </div>

                {paymentMethod === 'bank_transfer' && (
                  <div className="glass rounded-xl p-4 space-y-2">
                    <p className="text-sm font-medium text-ocean-800">Transfer ke:</p>
                    <div className="text-sm text-ocean-700 space-y-1">
                      <p>Bank: <strong>{process.env.NEXT_PUBLIC_BANK_NAME || 'Bank BCA'}</strong></p>
                      <p>No. Rek: <strong>{process.env.NEXT_PUBLIC_BANK_ACCOUNT || '1234567890'}</strong></p>
                      <p>A/N: <strong>{process.env.NEXT_PUBLIC_BANK_HOLDER || 'PT Alzafa Properti'}</strong></p>
                      <p>Jumlah: <strong className="ocean-gradient-text">{formatCurrency(budget.bookingFee)}</strong></p>
                    </div>
                  </div>
                )}

                {paymentMethod === 'qris' && (
                  <div className="glass rounded-xl p-8 text-center">
                    <div className="w-48 h-48 mx-auto bg-white rounded-xl flex items-center justify-center border-2 border-dashed border-ocean-200">
                      <div className="text-center">
                        <div className="text-4xl mb-2">📱</div>
                        <p className="text-sm text-ocean-600">QRIS Code</p>
                        <p className="text-xs text-ocean-400 mt-1">Scan dengan e-wallet / m-banking</p>
                      </div>
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-ocean-800 mb-2">
                    Upload Bukti Pembayaran
                  </label>
                  <div className="relative">
                    <input
                      type="file"
                      accept="image/*,.pdf"
                      onChange={(e) => setProofFile(e.target.files?.[0] || null)}
                      className="hidden"
                      id="proof-upload"
                    />
                    <label
                      htmlFor="proof-upload"
                      className="flex items-center justify-center gap-2 p-6 rounded-xl border-2 border-dashed border-ocean-200 hover:border-ocean-400 cursor-pointer transition-colors glass"
                    >
                      <Upload className="w-5 h-5 text-ocean-500" />
                      <span className="text-sm text-ocean-600">
                        {proofFile ? proofFile.name : 'Klik untuk upload bukti transfer'}
                      </span>
                    </label>
                  </div>
                </div>

                <Button className="w-full" onClick={submitPayment} loading={loading} disabled={!proofFile}>
                  Kirim Bukti Pembayaran
                </Button>
              </div>
            </Card>
          </div>
        )}

        {/* Step: Done */}
        {step === 'done' && (
          <div className="text-center animate-fade-in-up">
            <Card className="py-12">
              <div className="w-16 h-16 rounded-full ocean-gradient flex items-center justify-center mx-auto mb-4">
                <Check className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-xl font-bold text-ocean-900 mb-2">Pembayaran Berhasil Diajukan!</h2>
              <p className="text-ocean-600 mb-6 max-w-md mx-auto">
                Bukti pembayaran Anda sedang diverifikasi oleh tim accounting.
                Anda akan mendapat notifikasi setelah terverifikasi.
              </p>
              <Button onClick={() => router.push('/dashboard/consumer')}>
                Lihat Dashboard
              </Button>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
