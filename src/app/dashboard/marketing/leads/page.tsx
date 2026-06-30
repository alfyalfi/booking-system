'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { formatCurrency, formatDate, LEAD_STATUS_LABELS, getWhatsAppLink } from '@/lib/utils';
import type { Lead } from '@/lib/types';
import { MessageCircle } from 'lucide-react';

export default function MarketingLeadsPage() {
  const supabase = createClient();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [filter, setFilter] = useState('all');

  useEffect(() => { loadLeads(); }, [filter]);

  async function loadLeads() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    let query = supabase
      .from('leads')
      .select('*')
      .eq('marketing_id', user.id)
      .order('created_at', { ascending: false });

    if (filter !== 'all') query = query.eq('status', filter);

    const { data } = await query;
    if (data) setLeads(data);
  }

  async function updateStatus(id: string, status: string) {
    await supabase.from('leads').update({ status }).eq('id', id);
    loadLeads();
  }

  const filters = [
    { key: 'all', label: 'Semua' },
    { key: 'new', label: 'Baru' },
    { key: 'contacted', label: 'Dihubungi' },
    { key: 'interested', label: 'Tertarik' },
    { key: 'booking', label: 'Booking' },
    { key: 'converted', label: 'Konversi' },
    { key: 'lost', label: 'Tidak Lanjut' },
  ];

  return (
    <div className="space-y-6 animate-fade-in-up">
      <h1 className="text-2xl font-bold text-ocean-900">Calon Konsumen</h1>

      <div className="flex gap-2 flex-wrap">
        {filters.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
              filter === f.key ? 'ocean-gradient text-white' : 'glass text-ocean-600 hover:bg-white/50'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {leads.map((lead) => (
          <Card key={lead.id}>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold text-ocean-900">{lead.full_name}</p>
                <p className="text-sm text-ocean-500">{lead.phone} {lead.email && `— ${lead.email}`}</p>
                {lead.notes && <p className="text-xs text-ocean-400 mt-1">{lead.notes}</p>}
                <p className="text-xs text-ocean-400 mt-1">{formatDate(lead.created_at)}</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge status={lead.status} label={LEAD_STATUS_LABELS[lead.status]} />
                <a href={getWhatsAppLink(lead.phone, `Halo ${lead.full_name}, saya dari Alzafa Residence.`)} target="_blank" rel="noopener noreferrer">
                  <Button variant="success" size="sm"><MessageCircle className="w-4 h-4" /></Button>
                </a>
                <select
                  value={lead.status}
                  onChange={(e) => updateStatus(lead.id, e.target.value)}
                  className="text-xs glass rounded-lg px-2 py-1 text-ocean-700"
                >
                  {Object.entries(LEAD_STATUS_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>{v}</option>
                  ))}
                </select>
              </div>
            </div>
          </Card>
        ))}
        {leads.length === 0 && (
          <Card className="text-center py-12">
            <p className="text-ocean-500">Tidak ada lead dengan filter ini</p>
          </Card>
        )}
      </div>
    </div>
  );
}
