'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import {
  formatDate, LEAD_STATUS_LABELS, getWhatsAppLink, BOOKING_STATUS_LABELS,
} from '@/lib/utils';
import type { Lead, Booking } from '@/lib/types';
import { Users, MessageCircle, Plus, Phone } from 'lucide-react';
import Link from 'next/link';

export default function MarketingDashboard() {
  const supabase = createClient();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [stats, setStats] = useState({ leads: 0, bookings: 0, converted: 0 });
  const [showAddLead, setShowAddLead] = useState(false);
  const [newLead, setNewLead] = useState({ full_name: '', phone: '', email: '', notes: '' });
  const [userId, setUserId] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    setUserId(user.id);

    const { data: leadsData } = await supabase
      .from('leads')
      .select('*')
      .eq('marketing_id', user.id)
      .order('created_at', { ascending: false })
      .limit(10);

    const { data: bookingsData } = await supabase
      .from('bookings')
      .select('*, unit:units(*, block:blocks(*)), consumer:profiles(*)')
      .order('created_at', { ascending: false })
      .limit(10);

    if (leadsData) {
      setLeads(leadsData);
      setStats({
        leads: leadsData.length,
        bookings: bookingsData?.length || 0,
        converted: leadsData.filter((l) => l.status === 'converted').length,
      });
    }
    if (bookingsData) setBookings(bookingsData);
  }

  async function addLead(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    await supabase.from('leads').insert({
      marketing_id: userId,
      ...newLead,
      status: 'new',
    });
    setNewLead({ full_name: '', phone: '', email: '', notes: '' });
    setShowAddLead(false);
    setLoading(false);
    loadData();
  }

  async function updateLeadStatus(leadId: string, status: string) {
    await supabase.from('leads').update({ status }).eq('id', leadId);
    loadData();
  }

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ocean-900">Dashboard Marketing</h1>
          <p className="text-ocean-600">Kelola calon konsumen dan follow up</p>
        </div>
        <Button onClick={() => setShowAddLead(true)}>
          <Plus className="w-4 h-4" /> Tambah Lead
        </Button>
      </div>

      {/* Stats */}
      <div className="grid sm:grid-cols-3 gap-4">
        {[
          { label: 'Total Leads', value: stats.leads, icon: Users },
          { label: 'Booking Aktif', value: stats.bookings, icon: Phone },
          { label: 'Konversi', value: stats.converted, icon: MessageCircle },
        ].map((stat) => (
          <Card key={stat.label}>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl ocean-gradient flex items-center justify-center">
                <stat.icon className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold text-ocean-900">{stat.value}</p>
                <p className="text-xs text-ocean-500">{stat.label}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Add Lead Modal */}
      {showAddLead && (
        <Card>
          <CardHeader>
            <CardTitle>Tambah Calon Konsumen</CardTitle>
          </CardHeader>
          <form onSubmit={addLead} className="space-y-4">
            <Input label="Nama Lengkap" value={newLead.full_name} onChange={(e) => setNewLead({ ...newLead, full_name: e.target.value })} required />
            <Input label="No. WhatsApp" value={newLead.phone} onChange={(e) => setNewLead({ ...newLead, phone: e.target.value })} required />
            <Input label="Email" type="email" value={newLead.email} onChange={(e) => setNewLead({ ...newLead, email: e.target.value })} />
            <Input label="Catatan" value={newLead.notes} onChange={(e) => setNewLead({ ...newLead, notes: e.target.value })} />
            <div className="flex gap-2">
              <Button type="submit" loading={loading}>Simpan</Button>
              <Button variant="secondary" type="button" onClick={() => setShowAddLead(false)}>Batal</Button>
            </div>
          </form>
        </Card>
      )}

      {/* Recent Leads */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Calon Konsumen Terbaru</CardTitle>
            <Link href="/dashboard/marketing/leads">
              <Button variant="ghost" size="sm">Lihat Semua</Button>
            </Link>
          </div>
        </CardHeader>
        <div className="space-y-3">
          {leads.length === 0 ? (
            <p className="text-sm text-ocean-500 text-center py-6">Belum ada lead. Tambahkan calon konsumen baru.</p>
          ) : (
            leads.map((lead) => (
              <div key={lead.id} className="flex items-center justify-between glass rounded-xl p-4">
                <div>
                  <p className="font-medium text-ocean-900">{lead.full_name}</p>
                  <p className="text-xs text-ocean-500">{lead.phone} — {formatDate(lead.created_at)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge status={lead.status} label={LEAD_STATUS_LABELS[lead.status]} />
                  <a
                    href={getWhatsAppLink(lead.phone, `Halo ${lead.full_name}, saya dari Alzafa Residence. Bagaimana kabarnya?`)}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Button variant="success" size="sm">
                      <MessageCircle className="w-4 h-4" />
                    </Button>
                  </a>
                  {lead.status === 'new' && (
                    <Button variant="ghost" size="sm" onClick={() => updateLeadStatus(lead.id, 'contacted')}>
                      Hubungi
                    </Button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </Card>

      {/* Recent Bookings */}
      <Card>
        <CardHeader>
          <CardTitle>Booking Terbaru</CardTitle>
        </CardHeader>
        <div className="space-y-3">
          {bookings.length === 0 ? (
            <p className="text-sm text-ocean-500 text-center py-6">Belum ada booking</p>
          ) : (
            bookings.map((booking) => (
              <div key={booking.id} className="flex items-center justify-between glass rounded-xl p-4">
                <div>
                  <p className="font-medium text-ocean-900">
                    {(booking as Booking & { consumer?: { full_name: string } }).consumer?.full_name}
                  </p>
                  <p className="text-xs text-ocean-500">
                    Unit {booking.unit?.unit_number} — {booking.unit?.block?.name}
                  </p>
                </div>
                <Badge status={booking.status} label={BOOKING_STATUS_LABELS[booking.status]} />
              </div>
            ))
          )}
        </div>
      </Card>
    </div>
  );
}
