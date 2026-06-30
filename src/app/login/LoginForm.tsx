'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { Navbar } from '@/components/layout/Navbar';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { LogIn } from 'lucide-react';

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get('redirect') || '/dashboard';
  const supabase = createClient();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    const { error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (authError) {
      setError(
        authError.message === 'Invalid login credentials'
          ? 'Email atau password salah. Silakan coba lagi.'
          : authError.message
      );
      setLoading(false);
      return;
    }

    router.push(redirect);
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
                <LogIn className="w-7 h-7 text-white" />
              </div>
              <CardTitle className="text-xl">Masuk ke Akun</CardTitle>
              <CardDescription>
                Login untuk mengakses dashboard dan pantau booking Anda
              </CardDescription>
            </CardHeader>

            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                id="email"
                label="Email"
                type="email"
                placeholder="nama@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <Input
                id="password"
                label="Password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              {error && (
                <div className="p-3 rounded-xl bg-red-50 text-red-600 text-sm border border-red-100">
                  {error}
                </div>
              )}

              <Button type="submit" className="w-full" loading={loading}>
                Masuk
              </Button>
            </form>

            <p className="text-center text-sm text-ocean-600 mt-6">
              Belum punya akun?{' '}
              <Link href="/register" className="text-ocean-700 font-semibold hover:underline">
                Daftar sekarang
              </Link>
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}
