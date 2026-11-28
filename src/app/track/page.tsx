'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';

export default function TrackPage() {
  const [invoice, setInvoice] = useState('');
  const router = useRouter();

  const search = (e: React.FormEvent) => {
    e.preventDefault();
    if (!invoice.trim()) return;
    router.push(`/checkout/${invoice.trim()}`);
  };

  return (
    <main className="min-h-screen bg-vanilla text-darktext">
      <Navbar />
      <div className="max-w-md mx-auto px-6 py-20">
        <div className="bg-white border-2 border-kiwi/40 rounded-3xl p-8 shadow-soft">
          <div className="text-center text-4xl mb-3">🍏</div>
          <h1 className="text-2xl font-black mb-2 text-center">Cek Status Transaksi</h1>
          <p className="text-darktext/60 text-xs text-center mb-6 font-medium">Masukkan nomor invoice pesanan kamu</p>
          <form onSubmit={search} className="space-y-4">
            <input
              type="text"
              placeholder="INV-20261127-XXXXXX"
              value={invoice}
              onChange={(e) => setInvoice(e.target.value)}
              required
              className="w-full bg-white border-2 border-kiwi/50 focus:border-tropicana rounded-2xl px-4 py-3 text-sm font-mono font-bold outline-none transition"
            />
            <button
              type="submit"
              className="w-full bg-candy hover:bg-[#ffcf00] text-darktext font-black py-3.5 rounded-full transition text-sm shadow-candy"
            >
              Cek Status
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
