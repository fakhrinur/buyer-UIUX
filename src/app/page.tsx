'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import { API, formatRupiah } from '@/lib/api';

type Product = { id: string; name: string; price: number };
type Category = {
  id: string;
  name: string;
  slug: string;
  image: string;
  category: string;
  description: string;
  products: Product[];
};

export default function Home() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetch(`${API}/categories`)
      .then((res) => {
        if (!res.ok) throw new Error('Gagal memuat katalog');
        return res.json();
      })
      .then((data) => {
        if (Array.isArray(data)) setCategories(data);
      })
      .catch((err) => setError('Pastikan backend server berjalan di port 5000.'));
  }, []);

  const filtered = categories.filter((c) => c.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <main className="min-h-screen bg-vanilla text-darktext">
      <Navbar />

      <div className="max-w-6xl mx-auto px-6 py-14 text-center">
        <div className="inline-block bg-kiwi/40 text-tropicana font-extrabold px-4 py-1.5 rounded-full text-xs mb-4 border border-tropicana/20">
          ✨ Top Up Robux Roblox Paling Fresh & Legal
        </div>
        <h1 className="text-4xl md:text-6xl font-black mb-4 tracking-tight">
          Top Up Robux <span className="text-applered">Manis & Cepat!</span> 🍏
        </h1>
        <p className="text-darktext/70 max-w-xl mx-auto mb-8 font-medium text-sm md:text-base">
          Elfesera menyediakan Robux Roblox aman dengan proses instan. Bayar pakai Midtrans atau saldo wallet!
        </p>
        <div className="max-w-md mx-auto">
          <input
            type="text"
            placeholder="Cari game atau robux..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-white border-2 border-kiwi/60 focus:border-tropicana rounded-full px-6 py-3.5 shadow-soft outline-none font-medium text-sm transition"
          />
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 pb-24">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-4 h-8 bg-candy rounded-full"></div>
          <h2 className="text-2xl font-black">Katalog Pilihan</h2>
        </div>

        {error && <div className="bg-applered/10 border border-applered/30 text-applered text-xs p-4 rounded-2xl mb-6 font-bold">{error}</div>}

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {filtered.map((c) => {
            const cheapest = c.products.length ? Math.min(...c.products.map((p) => Number(p.price))) : null;
            return (
              <Link
                key={c.id}
                href={`/game/${c.slug}`}
                className="group bg-white border-2 border-kiwi/40 rounded-3xl overflow-hidden hover:border-tropicana hover:shadow-soft transition duration-300 flex flex-col"
              >
                <div className="h-52 overflow-hidden relative bg-vanilla">
                  {c.image ? (
                    <img src={c.image} alt={c.name} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-darktext/40 font-bold">No Image</div>
                  )}
                  <span className="absolute top-3 right-3 bg-mandarin text-white text-xs px-3 py-1 rounded-full font-extrabold shadow-sm">
                    {c.category}
                  </span>
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-extrabold text-xl mb-1 group-hover:text-tropicana transition">{c.name}</h3>
                    <p className="text-darktext/70 text-xs line-clamp-2 mb-4 font-medium">{c.description}</p>
                  </div>
                  <div className="flex items-center justify-between border-t border-vanilla pt-3">
                    <span className="text-xs font-bold text-darktext/60">Mulai dari</span>
                    <span className="text-applered font-black text-lg">{cheapest !== null ? formatRupiah(cheapest) : '-'}</span>
                  </div>
                </div>
              </Link>
            );
          })}
          {filtered.length === 0 && <div className="col-span-full text-center py-16 text-darktext/50 font-bold">Produk tidak ditemukan.</div>}
        </div>
      </div>
    </main>
  );
}
