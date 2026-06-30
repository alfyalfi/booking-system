export type UserRole = 'consumer' | 'marketing' | 'accounting' | 'spv';

export type UnitStatus = 'available' | 'booked' | 'sold';

export type BookingStatus =
  | 'draft'
  | 'pending_payment'
  | 'payment_submitted'
  | 'payment_verified'
  | 'documents_pending'
  | 'documents_verified'
  | 'construction'
  | 'ready_akad'
  | 'akad_done'
  | 'cancelled';

export type PaymentMethod = 'bank_transfer' | 'qris';
export type PaymentStatus = 'pending' | 'verified' | 'rejected';
export type DocumentStatus = 'pending' | 'submitted' | 'verified' | 'rejected';
export type LeadStatus = 'new' | 'contacted' | 'interested' | 'booking' | 'converted' | 'lost';

export interface Profile {
  id: string;
  full_name: string;
  phone: string | null;
  role: UserRole;
  is_active: boolean;
  created_at: string;
}

export interface Housing {
  id: string;
  name: string;
  description: string | null;
  location: string | null;
  image_url: string | null;
  is_active: boolean;
}

export interface Block {
  id: string;
  housing_id: string;
  name: string;
  total_units: number;
}

export interface Unit {
  id: string;
  block_id: string;
  unit_number: string;
  unit_type: string;
  price: number;
  status: UnitStatus;
  block?: Block;
}

export interface Lead {
  id: string;
  marketing_id: string;
  full_name: string;
  phone: string;
  email: string | null;
  status: LeadStatus;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface Booking {
  id: string;
  consumer_id: string;
  unit_id: string;
  marketing_id: string | null;
  lead_id: string | null;
  status: BookingStatus;
  booking_fee: number;
  dp_amount: number;
  akad_fee: number;
  notary_fee: number;
  admin_fee: number;
  total_price: number;
  construction_progress: number;
  notes: string | null;
  akad_date: string | null;
  created_at: string;
  updated_at: string;
  unit?: Unit & { block?: Block & { housing?: Housing } };
  consumer?: Profile;
  payments?: Payment[];
  documents?: Document[];
}

export interface Payment {
  id: string;
  booking_id: string;
  amount: number;
  method: PaymentMethod;
  proof_url: string | null;
  status: PaymentStatus;
  verified_by: string | null;
  verified_at: string | null;
  rejection_reason: string | null;
  created_at: string;
  booking?: Booking;
}

export interface DocumentType {
  id: string;
  code: string;
  name: string;
  description: string | null;
  is_required: boolean;
  sort_order: number;
}

export interface Document {
  id: string;
  booking_id: string;
  document_type_id: string;
  file_url: string | null;
  status: DocumentStatus;
  uploaded_by: string | null;
  verified_by: string | null;
  verified_at: string | null;
  rejection_reason: string | null;
  notes: string | null;
  document_type?: DocumentType;
}

export interface BudgetBreakdown {
  totalPrice: number;
  bookingFee: number;
  dpAmount: number;
  akadFee: number;
  notaryFee: number;
  adminFee: number;
  remainingAfterDp: number;
}
