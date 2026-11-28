'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import { apiFetch, setSession } from '@/lib/api';

const inputClass =
  'w-full bg-white border-2 border-kiwi/50 focus:border-tropicana rounded-2xl px-4 py-2.5 text-sm font-medium outline-none transition';

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await apiFetch('/auth/register', {
        method: 'POST',
        body: JSON.stringify(form)
      });
      setSession(data.token, data.user);
      router.push('/');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-vanilla text-darktext">
      <Navbar />
      <div className="max-w-md mx-auto px-6 py-16">
        <div className="bg-white border-2 border-kiwi/40 rounded-3xl p-8 shadow-soft">
          <div className="text-center text-4xl mb-3">🥝</div>
          <h1 className="text-2xl font-black mb-1 text-center">Daftar Akun</h1>
          <p className="text-darktext/60 text-xs text-center mb-6 font-medium">
            Buat akun untuk mulai transaksi di Elfesera
          </p>
          {error && <div className="bg-applered/10 border border-applered/30 text-applered text-xs p-3 rounded-2xl mb-4 font-bold">{error}</div>}
          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="block text-xs font-extrabold text-darktext/60 mb-1">Nama</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-extrabold text-darktext/60 mb-1">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-extrabold text-darktext/60 mb-1">No. WhatsApp (opsional)</label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-extrabold text-darktext/60 mb-1">Password (min. 6 karakter)</label>
              <input
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
                minLength={6}
                className={inputClass}
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-candy hover:bg-[#ffcf00] text-darktext font-black py-3.5 rounded-full transition shadow-candy text-sm disabled:opacity-50"
            >
              {loading ? 'Memproses...' : 'Daftar'}
            </button>
          </form>
          <p className="text-center text-xs text-darktext/60 mt-5 font-medium">
            Sudah punya akun?{' '}
            <Link href="/login" className="text-tropicana font-extrabold hover:text-[#688c10]">
              Login
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
