'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import { API, apiFetch, formatRupiah, getToken } from '@/lib/api';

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

type Review = {
  id: string;
  rating: number;
  comment: string;
  createdAt: string;
  user: { id?: string; name: string };
};

export default function Home() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');

  const [reviews, setReviews] = useState<Review[]>([]);
  const [avgRating, setAvgRating] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);

  const [ratingInput, setRatingInput] = useState(5);
  const [commentInput, setCommentInput] = useState('');
  const [reviewError, setReviewError] = useState('');
  const [reviewNotice, setReviewNotice] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isLoggedIn = typeof window !== 'undefined' && !!getToken();

  const loadReviews = useCallback(async () => {
    try {
      const res = await fetch(`${API}/reviews`);
      const data = await res.json();
      if (res.ok) {
        setReviews(data.reviews || []);
        setAvgRating(data.averageRating || 0);
        setTotalReviews(data.totalReviews || 0);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    fetch(`${API}/categories`)
      .then((res) => {
        if (!res.ok) throw new Error('Gagal memuat katalog');
        return res.json();
      })
      .then((data) => {
        if (Array.isArray(data)) setCategories(data);
      })
      .catch(() => setError('Pastikan backend server berjalan di port 5000.'));

    loadReviews();
  }, [loadReviews]);

  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setReviewError('');
    setReviewNotice('');
    setSubmitting(true);
    try {
      await apiFetch('/reviews', {
        method: 'POST',
        body: JSON.stringify({ rating: Number(ratingInput), comment: commentInput })
      });
      setReviewNotice('Terima kasih! Testimoni kamu berhasil dikirim.');
      setCommentInput('');
      loadReviews();
    } catch (err: any) {
      setReviewError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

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

      <div className="max-w-6xl mx-auto px-6 pb-16">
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

      <div className="max-w-6xl mx-auto px-6 pb-24 border-t-2 border-kiwi/30 pt-16">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-4 h-8 bg-tropicana rounded-full"></div>
              <h2 className="text-2xl font-black">Testimoni & Penilaian Pembeli</h2>
            </div>
            <p className="text-darktext/70 text-sm font-medium">Apa kata mereka yang sudah top up di Elfesera?</p>
          </div>
          <div className="bg-white border-2 border-kiwi/40 rounded-2xl px-6 py-3 shadow-soft flex items-center gap-3">
            <span className="text-3xl font-black text-tropicana">⭐ {avgRating}</span>
            <div className="text-xs font-extrabold text-darktext/60">
              <div>Rating Rata-rata</div>
              <div>{totalReviews} ulasan terverifikasi</div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1">
            {isLoggedIn ? (
              <form onSubmit={submitReview} className="bg-white border-2 border-kiwi/40 rounded-3xl p-6 shadow-soft space-y-4 sticky top-24">
                <h3 className="text-lg font-black">Tulis Testimoni Kamu</h3>
                {reviewError && <div className="bg-applered/10 border border-applered/30 text-applered text-xs p-3 rounded-2xl font-bold">{reviewError}</div>}
                {reviewNotice && <div className="bg-kiwi/30 border border-tropicana/30 text-tropicana text-xs p-3 rounded-2xl font-bold">{reviewNotice}</div>}
                <div>
                  <label className="block text-xs font-extrabold text-darktext/60 mb-1">Rating</label>
                  <select
                    value={ratingInput}
                    onChange={(e) => setRatingInput(Number(e.target.value))}
                    className="w-full bg-white border-2 border-kiwi/50 focus:border-tropicana rounded-2xl px-4 py-2.5 text-sm font-bold outline-none"
                  >
                    <option value={5}>⭐⭐⭐⭐⭐ (Sangat Puas)</option>
                    <option value={4}>⭐⭐⭐⭐ (Puas)</option>
                    <option value={3}>⭐⭐⭐ (Cukup)</option>
                    <option value={2}>⭐⭐ (Kurang)</option>
                    <option value={1}>⭐ (Sangat Kurang)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-extrabold text-darktext/60 mb-1">Komentar / Testimoni</label>
                  <textarea
                    rows={4}
                    placeholder="Cth: Top up Robux super cepat, gak sampai 5 menit langsung masuk!"
                    value={commentInput}
                    onChange={(e) => setCommentInput(e.target.value)}
                    required
                    minLength={3}
                    maxLength={500}
                    className="w-full bg-white border-2 border-kiwi/50 focus:border-tropicana rounded-2xl p-4 text-sm font-medium outline-none resize-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-candy hover:bg-[#ffcf00] text-darktext font-black py-3.5 rounded-full transition shadow-candy text-sm disabled:opacity-50"
                >
                  {submitting ? 'Mengirim...' : 'Kirim Testimoni'}
                </button>
              </form>
            ) : (
              <div className="bg-white border-2 border-kiwi/40 rounded-3xl p-6 shadow-soft text-center space-y-4 sticky top-24">
                <div className="w-12 h-12 bg-candy/40 rounded-full flex items-center justify-center mx-auto text-xl font-black">💬</div>
                <h3 className="text-base font-black">Ingin Menulis Testimoni?</h3>
                <p className="text-xs text-darktext/60 font-medium">Silakan login terlebih dahulu untuk memberikan rating dan ulasan.</p>
                <Link
                  href="/login"
                  className="block w-full bg-tropicana hover:bg-[#688c10] text-white font-black py-3 rounded-full text-center transition text-sm shadow-soft"
                >
                  Login Sekarang
                </Link>
              </div>
            )}
          </div>

          <div className="lg:col-span-2 space-y-4">
            {reviews.length === 0 && (
              <div className="bg-white border-2 border-kiwi/40 rounded-3xl p-10 text-center text-darktext/50 font-bold shadow-soft">
                Belum ada testimoni. Jadilah yang pertama memberikan ulasan!
              </div>
            )}
            {reviews.map((r) => (
              <div key={r.id} className="bg-white border-2 border-kiwi/40 rounded-3xl p-6 shadow-soft space-y-3">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <div className="w-9 h-9 rounded-full bg-kiwi/40 flex items-center justify-center font-black text-sm">
                      {r.user?.name ? r.user.name.slice(0, 1).toUpperCase() : 'U'}
                    </div>
                    <div>
                      <div className="font-extrabold text-sm">{r.user?.name || 'Pelanggan'}</div>
                      <div className="text-[10px] text-darktext/50 font-medium">{new Date(r.createdAt).toLocaleDateString('id-ID')}</div>
                    </div>
                  </div>
                  <div className="text-sm font-black text-tropicana">
                    {'⭐'.repeat(r.rating)}
                  </div>
                </div>
                <p className="text-sm text-darktext/80 font-medium">{r.comment}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
