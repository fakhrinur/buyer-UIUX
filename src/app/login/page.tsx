'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import { apiFetch, setSession } from '@/lib/api';

const inputClass =
  'w-full bg-white border-2 border-kiwi/50 focus:border-tropicana rounded-2xl px-4 py-2.5 text-sm font-medium outline-none transition';

export default function LoginPage() {
  const router = useRouter();
  const [next, setNext] = useState('/');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const n = new URLSearchParams(window.location.search).get('next');
    if (n) setNext(n);
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await apiFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      });
      setSession(data.token, data.user);
      router.push(next);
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
          <div className="text-center text-4xl mb-3">🍎</div>
          <h1 className="text-2xl font-black mb-1 text-center">Masuk</h1>
          <p className="text-darktext/60 text-xs text-center mb-6 font-medium">
            Login untuk wallet, pesanan, dan riwayat transaksi
          </p>
          {error && <div className="bg-applered/10 border border-applered/30 text-applered text-xs p-3 rounded-2xl mb-4 font-bold">{error}</div>}
          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="block text-xs font-extrabold text-darktext/60 mb-1">Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className={inputClass} />
            </div>
            <div>
              <label className="block text-xs font-extrabold text-darktext/60 mb-1">Password</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required className={inputClass} />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-candy hover:bg-[#ffcf00] text-darktext font-black py-3.5 rounded-full transition shadow-candy text-sm disabled:opacity-50"
            >
              {loading ? 'Memproses...' : 'Login'}
            </button>
          </form>
          <p className="text-center text-xs text-darktext/60 mt-5 font-medium">
            Belum punya akun?{' '}
            <Link href="/register" className="text-tropicana font-extrabold hover:text-[#688c10]">
              Daftar
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
