import Link from 'next/link';
import { Navbar } from '@/components/layout/Navbar';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import {
  Home, Shield, CreditCard, FileCheck, TrendingUp, Users, ArrowRight, MapPin,
} from 'lucide-react';

const features = [
  {
    icon: Home,
    title: 'Pilih Unit Favorit',
    description: 'Pilih perumahan, blok, dan unit yang sesuai kebutuhan Anda dengan detail lengkap.',
  },
  {
    icon: CreditCard,
    title: 'Pembayaran Online',
    description: 'Bayar booking fee via transfer bank atau QRIS langsung dari web.',
  },
  {
    icon: FileCheck,
    title: 'Pantau Berkas',
    description: 'Upload dan pantau progress kelengkapan berkas hingga siap akad.',
  },
  {
    icon: TrendingUp,
    title: 'Progress Pembangunan',
    description: 'Lihat perkembangan pembangunan rumah Anda secara real-time.',
  },
];

const steps = [
  { step: '01', title: 'Daftar Akun', desc: 'Buat akun konsumen untuk memulai proses booking.' },
  { step: '02', title: 'Pilih Unit', desc: 'Pilih perumahan, blok, dan unit yang diinginkan.' },
  { step: '03', title: 'Bayar Booking Fee', desc: 'Lakukan pembayaran booking fee via web.' },
  { step: '04', title: 'Lengkapi Berkas', desc: 'Upload berkas dan pantau verifikasi hingga akad.' },
];

export default function HomePage() {
  return (
    <div className="min-h-screen">
      <Navbar />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-20 left-10 w-72 h-72 bg-ocean-300/30 rounded-full blur-3xl" />
          <div className="absolute bottom-10 right-10 w-96 h-96 bg-teal-300/20 rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-sky-200/20 rounded-full blur-3xl" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-24">
          <div className="text-center animate-fade-in-up">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass text-sm text-ocean-700 mb-6">
              <Shield className="w-4 h-4" />
              Perumahan Subsidi Terpercaya
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-ocean-900 leading-tight mb-6">
              Wujudkan Rumah Impian di{' '}
              <span className="ocean-gradient-text">Alzafa Residence</span>
            </h1>
            <p className="text-lg text-ocean-600 max-w-2xl mx-auto mb-8">
              Sistem booking online untuk perumahan subsidi. Pilih unit, bayar, dan pantau
              progress pembangunan hingga akad — semua dalam satu platform.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/register">
                <Button size="lg">
                  Mulai Booking
                  <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
              <Link href="/login">
                <Button variant="secondary" size="lg">
                  Sudah Punya Akun?
                </Button>
              </Link>
            </div>
          </div>

          {/* Featured Housing */}
          <div className="mt-20 max-w-4xl mx-auto">
            <Card hover className="p-0 overflow-hidden">
              <div className="grid md:grid-cols-2">
                <div className="h-64 md:h-auto ocean-gradient flex items-center justify-center relative">
                  <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />
                  <Home className="w-24 h-24 text-white/80" />
                </div>
                <div className="p-8">
                  <div className="inline-block px-3 py-1 rounded-full bg-teal-100 text-teal-700 text-xs font-semibold mb-3">
                    TERSEDIA
                  </div>
                  <h2 className="text-2xl font-bold text-ocean-900 mb-2">
                    Alzafa Residence Tahap 3
                  </h2>
                  <div className="flex items-center gap-1.5 text-ocean-600 text-sm mb-4">
                    <MapPin className="w-4 h-4" />
                    Jl. Alzafa Raya No. 123, Bekasi, Jawa Barat
                  </div>
                  <p className="text-ocean-600 text-sm mb-6">
                    Perumahan subsidi berkualitas dengan 4 blok, tipe 36/45/60. Fasilitas lengkap
                    dengan lokasi strategis.
                  </p>
                  <div className="grid grid-cols-3 gap-4 mb-6">
                    <div className="text-center">
                      <div className="text-lg font-bold text-ocean-800">4</div>
                      <div className="text-xs text-ocean-500">Blok</div>
                    </div>
                    <div className="text-center">
                      <div className="text-lg font-bold text-ocean-800">72</div>
                      <div className="text-xs text-ocean-500">Unit</div>
                    </div>
                    <div className="text-center">
                      <div className="text-lg font-bold text-ocean-800">3</div>
                      <div className="text-xs text-ocean-500">Tipe</div>
                    </div>
                  </div>
                  <div className="text-sm text-ocean-500 mb-4">Mulai dari</div>
                  <div className="text-2xl font-bold ocean-gradient-text mb-4">
                    Rp 156.000.000
                  </div>
                  <Link href="/register">
                    <Button className="w-full">Lihat Unit Tersedia</Button>
                  </Link>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-ocean-900 mb-3">Kenapa Alzafa Booking?</h2>
            <p className="text-ocean-600">Proses booking rumah subsidi yang mudah dan transparan</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature) => (
              <Card key={feature.title} hover className="text-center">
                <div className="w-12 h-12 rounded-xl ocean-gradient flex items-center justify-center mx-auto mb-4 shadow-lg shadow-ocean-500/20">
                  <feature.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="font-semibold text-ocean-900 mb-2">{feature.title}</h3>
                <p className="text-sm text-ocean-600">{feature.description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-ocean-900 mb-3">Cara Booking</h2>
            <p className="text-ocean-600">4 langkah mudah menuju rumah impian</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((item) => (
              <div key={item.step} className="glass-card p-6 relative">
                <div className="text-3xl font-bold ocean-gradient-text mb-3">{item.step}</div>
                <h3 className="font-semibold text-ocean-900 mb-2">{item.title}</h3>
                <p className="text-sm text-ocean-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="glass-strong rounded-3xl p-10 text-center relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-ocean-300/20 rounded-full blur-3xl -z-10" />
            <Users className="w-12 h-12 text-ocean-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-ocean-900 mb-3">
              Siap Memiliki Rumah Sendiri?
            </h2>
            <p className="text-ocean-600 mb-6 max-w-lg mx-auto">
              Daftar sekarang dan mulai proses booking Alzafa Residence Tahap 3.
              Tim marketing kami siap membantu Anda.
            </p>
            <Link href="/register">
              <Button size="lg">
                Daftar Sekarang
                <ArrowRight className="w-5 h-5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/40 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-sm text-ocean-500">
          <p>&copy; 2026 Alzafa Properti. Sistem Booking Perumahan Subsidi.</p>
        </div>
      </footer>
    </div>
  );
}
