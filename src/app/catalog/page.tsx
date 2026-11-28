'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import { API, formatRupiah } from '@/lib/api';

type Product = {
  id: string;
  name: string;
  nominal: string;
  price: number;
  category: { id: string; name: string; slug: string };
};

export default function CatalogPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');

  useEffect(() => {
    fetch(`${API}/categories`)
      .then((res) => res.json())
      .then((data) => {
        if (!Array.isArray(data)) return;
        setCategories(data);
        const flat: Product[] = [];
        for (const c of data) {
          for (const p of c.products || []) {
            flat.push({
              id: p.id,
              name: p.name,
              nominal: p.nominal,
              price: p.price,
              category: { id: c.id, name: c.name, slug: c.slug }
            });
          }
        }
        setProducts(flat);
      })
      .catch(() => undefined);
  }, []);

  const filtered = products.filter((p) => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) || p.nominal.toLowerCase().includes(search.toLowerCase());
    const matchCat = !selectedCategory || p.category?.id === selectedCategory;
    return matchSearch && matchCat;
  });

  return (
    <main className="min-h-screen bg-vanilla text-darktext">
      <Navbar />
      <div className="max-w-6xl mx-auto px-6 py-10 space-y-8">
        <div className="bg-white border-2 border-kiwi/40 rounded-3xl p-6 md:p-8 shadow-soft flex flex-col md:flex-row justify-between items-center gap-4">
          <div>
            <h1 className="text-3xl font-black mb-1">Katalog Produk</h1>
            <p className="text-darktext/70 text-sm font-medium">Pilih produk game dan top up instan Elfesera.</p>
          </div>
          <Link
            href="/robux"
            className="px-6 py-3 bg-candy hover:bg-[#ffcf00] text-darktext font-black rounded-full shadow-candy transition text-sm"
          >
            Beli Robux Fleksibel 🟢
          </Link>
        </div>

        <div className="flex flex-col md:flex-row gap-4">
          <input
            type="text"
            placeholder="Cari produk / nominal..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 bg-white border-2 border-kiwi/50 focus:border-tropicana rounded-2xl px-4 py-3 text-sm font-medium outline-none transition"
          />
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="bg-white border-2 border-kiwi/50 focus:border-tropicana rounded-2xl px-4 py-3 text-sm font-bold outline-none transition"
          >
            <option value="">Semua Kategori</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((p) => (
            <div key={p.id} className="bg-white border-2 border-kiwi/40 rounded-3xl p-6 shadow-soft flex flex-col justify-between">
              <div>
                <span className="text-xs bg-candy/45 text-darktext font-extrabold px-3 py-1 rounded-full">
                  {p.category?.name || 'Roblox'}
                </span>
                <h3 className="text-lg font-black mt-3 mb-1">{p.name}</h3>
                <p className="text-xs text-darktext/60 font-bold mb-4">Nominal: {p.nominal}</p>
              </div>
              <div className="flex items-center justify-between border-t border-kiwi/30 pt-4 mt-2">
                <span className="text-lg font-black text-applered">{formatRupiah(p.price)}</span>
                <Link
                  href={`/game/${p.category?.slug || 'roblox'}`}
                  className="px-4 py-2 bg-tropicana hover:bg-[#688c10] text-white font-extrabold text-xs rounded-full shadow-soft transition"
                >
                  Beli Sekarang
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
