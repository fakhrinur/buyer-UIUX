'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { apiFetch, clearSession, getUser, User } from '@/lib/api';

export default function Navbar() {
  const [user, setUser] = useState<User | null>(null);
  const [balance, setBalance] = useState<number | null>(null);

  useEffect(() => {
    const load = async () => {
      const u = getUser();
      setUser(u);
      if (u) {
        try {
          const wallet = await apiFetch('/wallet');
          setBalance(wallet.balance);
        } catch {
          setBalance(null);
        }
      } else {
        setBalance(null);
      }
    };
    load();
    window.addEventListener('auth-change', load);
    return () => window.removeEventListener('auth-change', load);
  }, []);

  return (
    <nav className="sticky top-0 z-50 bg-tropicana text-vanilla shadow-soft">
      <div className="max-w-6xl mx-auto px-4 md:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
        <Link href="/" className="flex items-center gap-2 text-xl font-black tracking-tight">
          <span className="w-9 h-9 rounded-2xl bg-candy text-darktext flex items-center justify-center text-lg shadow-soft">
            🍎
          </span>
          ELFESERA
        </Link>

        <div className="flex flex-wrap gap-2 md:gap-4 items-center text-sm font-bold">
          <Link href="/" className="px-2 py-1 rounded-full hover:bg-white/15 hover:text-candy transition">
            Beranda
          </Link>
          <Link href="/catalog" className="px-2 py-1 rounded-full hover:bg-white/15 hover:text-candy transition">
            Katalog
          </Link>
          <Link href="/robux" className="px-3 py-1 rounded-full bg-candy text-darktext hover:bg-[#ffcf00] transition shadow-soft">
            Beli Robux 🟢
          </Link>
          <Link href="/track" className="px-2 py-1 rounded-full hover:bg-white/15 hover:text-candy transition">
            Cek Transaksi
          </Link>
          {user ? (
            <>
              <Link href="/wallet" className="px-2 py-1 rounded-full hover:bg-white/15 hover:text-candy transition">
                Wallet{balance !== null ? ` · Rp ${balance.toLocaleString('id-ID')}` : ''}
              </Link>
              <Link href="/orders" className="px-2 py-1 rounded-full hover:bg-white/15 hover:text-candy transition">
                Pesanan
              </Link>
              <Link href="/profile" className="px-2 py-1 rounded-full hover:bg-white/15 hover:text-candy transition">
                Profil
              </Link>
              <span className="hidden md:inline text-vanilla/80">{user.name}</span>
              <button
                onClick={() => {
                  clearSession();
                  window.location.href = '/';
                }}
                className="bg-white/15 hover:bg-white/25 px-3 py-1.5 rounded-full transition"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="px-2 py-1 rounded-full hover:bg-white/15 hover:text-candy transition">
                Login
              </Link>
              <Link
                href="/register"
                className="bg-candy text-darktext hover:bg-[#ffcf00] px-4 py-1.5 rounded-full font-extrabold shadow-soft transition"
              >
                Daftar
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
