'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { Navbar } from '@/components/layout/Navbar';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { UserPlus } from 'lucide-react';

export default function RegisterPage() {
  const router = useRouter();
  const supabase = createClient();

  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function updateField(field: string, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    if (form.password !== form.confirmPassword) {
      setError('Password dan konfirmasi password tidak cocok.');
      return;
    }

    if (form.password.length < 6) {
      setError('Password minimal 6 karakter.');
      return;
    }

    setLoading(true);

    const { error: authError } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
      options: {
        data: {
          full_name: form.fullName,
          phone: form.phone,
          role: 'consumer',
        },
      },
    });

    if (authError) {
      const msg =
        authError.message.includes('Database error')
          ? 'Gagal membuat akun. Hubungi admin — database trigger perlu diperbaiki (jalankan supabase/fix-auth.sql).'
          : authError.message;
      setError(msg);
      setLoading(false);
      return;
    }

    router.push('/booking');
    router.refresh();
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-md animate-fade-in-up">
          <Card>
            <CardHeader className="text-center">
              <div className="w-14 h-14 rounded-2xl ocean-gradient flex items-center justify-center mx-auto mb-4 shadow-lg shadow-ocean-500/20">
                <UserPlus className="w-7 h-7 text-white" />
              </div>
              <CardTitle className="text-xl">Daftar Akun Konsumen</CardTitle>
              <CardDescription>
                Buat akun untuk memulai proses booking perumahan subsidi
              </CardDescription>
            </CardHeader>

            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                id="fullName"
                label="Nama Lengkap"
                placeholder="Nama sesuai KTP"
                value={form.fullName}
                onChange={(e) => updateField('fullName', e.target.value)}
                required
              />
              <Input
                id="phone"
                label="No. WhatsApp"
                placeholder="08xxxxxxxxxx"
                value={form.phone}
                onChange={(e) => updateField('phone', e.target.value)}
                required
              />
              <Input
                id="email"
                label="Email"
                type="email"
                placeholder="nama@email.com"
                value={form.email}
                onChange={(e) => updateField('email', e.target.value)}
                required
              />
              <Input
                id="password"
                label="Password"
                type="password"
                placeholder="Minimal 6 karakter"
                value={form.password}
                onChange={(e) => updateField('password', e.target.value)}
                required
              />
              <Input
                id="confirmPassword"
                label="Konfirmasi Password"
                type="password"
                placeholder="Ulangi password"
                value={form.confirmPassword}
                onChange={(e) => updateField('confirmPassword', e.target.value)}
                required
              />

              {error && (
                <div className="p-3 rounded-xl bg-red-50 text-red-600 text-sm border border-red-100">
                  {error}
                </div>
              )}

              <Button type="submit" className="w-full" loading={loading}>
                Daftar & Mulai Booking
              </Button>
            </form>

            <p className="text-center text-sm text-ocean-600 mt-6">
              Sudah punya akun?{' '}
              <Link href="/login" className="text-ocean-700 font-semibold hover:underline">
                Masuk di sini
              </Link>
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}
