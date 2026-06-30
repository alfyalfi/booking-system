import { cn } from '@/lib/utils';

const statusColors: Record<string, string> = {
  draft: 'bg-gray-100 text-gray-700',
  pending_payment: 'bg-amber-100 text-amber-700',
  payment_submitted: 'bg-blue-100 text-blue-700',
  payment_verified: 'bg-teal-100 text-teal-700',
  documents_pending: 'bg-orange-100 text-orange-700',
  documents_verified: 'bg-emerald-100 text-emerald-700',
  construction: 'bg-cyan-100 text-cyan-700',
  ready_akad: 'bg-purple-100 text-purple-700',
  akad_done: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
  pending: 'bg-amber-100 text-amber-700',
  verified: 'bg-green-100 text-green-700',
  rejected: 'bg-red-100 text-red-700',
  submitted: 'bg-blue-100 text-blue-700',
  new: 'bg-sky-100 text-sky-700',
  contacted: 'bg-blue-100 text-blue-700',
  interested: 'bg-teal-100 text-teal-700',
  booking: 'bg-purple-100 text-purple-700',
  converted: 'bg-green-100 text-green-700',
  lost: 'bg-red-100 text-red-700',
  available: 'bg-green-100 text-green-700',
  booked: 'bg-amber-100 text-amber-700',
  sold: 'bg-gray-100 text-gray-700',
};

interface BadgeProps {
  status: string;
  label: string;
  className?: string;
}

export function Badge({ status, label, className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
        statusColors[status] || 'bg-gray-100 text-gray-700',
        className
      )}
    >
      {label}
    </span>
  );
}
