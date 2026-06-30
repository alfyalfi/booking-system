import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(date: string): string {
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(date));
}

export function formatDateTime(date: string): string {
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date));
}

export function calculateBudget(totalPrice: number) {
  const bookingFee = 5_000_000;
  const dpAmount = Math.round(totalPrice * 0.1);
  const akadFee = 2_500_000;
  const notaryFee = 1_500_000;
  const adminFee = 500_000;

  return {
    totalPrice,
    bookingFee,
    dpAmount,
    akadFee,
    notaryFee,
    adminFee,
    remainingAfterDp: totalPrice - dpAmount,
  };
}

export function getWhatsAppLink(phone: string, message: string): string {
  const cleanPhone = phone.replace(/\D/g, '');
  const formattedPhone = cleanPhone.startsWith('0')
    ? '62' + cleanPhone.slice(1)
    : cleanPhone;
  return `https://wa.me/${formattedPhone}?text=${encodeURIComponent(message)}`;
}

export const BOOKING_STATUS_LABELS: Record<string, string> = {
  draft: 'Draft',
  pending_payment: 'Menunggu Pembayaran',
  payment_submitted: 'Pembayaran Diajukan',
  payment_verified: 'Pembayaran Terverifikasi',
  documents_pending: 'Melengkapi Berkas',
  documents_verified: 'Berkas Terverifikasi',
  construction: 'Pembangunan',
  ready_akad: 'Siap Akad',
  akad_done: 'Akad Selesai',
  cancelled: 'Dibatalkan',
};

export const PAYMENT_STATUS_LABELS: Record<string, string> = {
  pending: 'Menunggu Verifikasi',
  verified: 'Terverifikasi',
  rejected: 'Ditolak',
};

export const DOCUMENT_STATUS_LABELS: Record<string, string> = {
  pending: 'Belum Upload',
  submitted: 'Menunggu Verifikasi',
  verified: 'Terverifikasi',
  rejected: 'Ditolak',
};

export const LEAD_STATUS_LABELS: Record<string, string> = {
  new: 'Baru',
  contacted: 'Sudah Dihubungi',
  interested: 'Tertarik',
  booking: 'Booking',
  converted: 'Konversi',
  lost: 'Tidak Lanjut',
};

export const ROLE_LABELS: Record<string, string> = {
  consumer: 'Konsumen',
  marketing: 'Marketing',
  accounting: 'Accounting',
  spv: 'Supervisor',
};

export const ROLE_DASHBOARD_PATH: Record<string, string> = {
  consumer: '/dashboard/consumer',
  marketing: '/dashboard/marketing',
  accounting: '/dashboard/accounting',
  spv: '/dashboard/spv',
};
