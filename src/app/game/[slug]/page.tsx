'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import { API, apiFetch, formatRupiah, getToken, getUser } from '@/lib/api';

type Product = { id: string; name: string; price: number; nominal: string; isActive: boolean };
type Category = {
  id: string;
  name: string;
  slug: string;
  image: string;
  category: string;
  description: string;
  serverCheck: boolean;
  products: Product[];
};

const inputClass =
  'w-full bg-white border-2 border-kiwi/50 focus:border-tropicana rounded-2xl px-4 py-2.5 text-sm font-medium outline-none transition';

export default function GameDetail() {
  const params = useParams();
  const router = useRouter();
  const slug = params?.slug as string;

  const [category, setCategory] = useState<Category | null>(null);
  const [productId, setProductId] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [recipient, setRecipient] = useState('');
  const [serverId, setServerId] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'GATEWAY' | 'WALLET'>('GATEWAY');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [balance, setBalance] = useState<number | null>(null);

  useEffect(() => {
    if (!slug) return;
    fetch(`${API}/games/${slug}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.id) {
          setCategory(data);
          if (data.products.length) setProductId(data.products[0].id);
        } else setError('Kategori tidak ditemukan');
      })
      .catch((err) => setError(err.message));
  }, [slug]);

  useEffect(() => {
    if (!getToken()) return;
    const user = getUser();
    if (user?.email) setEmail(user.email);
    apiFetch('/wallet')
      .then((w) => setBalance(w.balance))
      .catch(() => setBalance(null));
  }, []);

  const selected = category?.products.find((p) => p.id === productId);
  const subtotal = selected ? Number(selected.price) * quantity : 0;
  const isLoggedIn = !!getToken();

  const checkout = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!selected) return setError('Pilih produk terlebih dahulu');
    if (!recipient.trim()) return setError('Username Roblox wajib diisi');
    if (category?.serverCheck && !serverId.trim()) return setError('Server ID wajib diisi');

    if (paymentMethod === 'WALLET' && !isLoggedIn) {
      router.push(`/login?next=/game/${slug}`);
      return;
    }
    if (paymentMethod === 'WALLET' && balance !== null && balance < subtotal) {
      return setError('Saldo wallet tidak cukup. Silakan top up terlebih dahulu.');
    }

    setLoading(true);
    try {
      const order = await apiFetch('/orders', {
        method: 'POST',
        body: JSON.stringify({
          productId,
          quantity,
          gameUserId: recipient,
          gameServerId: serverId || null,
          email: email || null,
          phone: phone || null,
          paymentMethod
        })
      });
      router.push(`/checkout/${order.invoiceNumber}`);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!category && !error) {
    return (
      <main className="min-h-screen bg-vanilla text-darktext">
        <Navbar />
        <div className="flex items-center justify-center py-32 text-darktext/60 text-sm font-bold">Memuat...</div>
      </main>
    );
  }

  if (!category) {
    return (
      <main className="min-h-screen bg-vanilla text-darktext">
        <Navbar />
        <div className="flex items-center justify-center py-32 text-darktext/60 text-sm font-bold">{error}</div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-vanilla text-darktext">
      <Navbar />

      <div className="max-w-4xl mx-auto px-6 py-10">
        <div className="bg-white border-2 border-kiwi/40 rounded-3xl p-6 flex flex-col md:flex-row gap-6 items-center mb-8 shadow-soft">
          <img src={category.image} alt={category.name} className="w-32 h-32 rounded-2xl object-cover border-4 border-kiwi/50" />
          <div>
            <span className="text-xs bg-mandarin/20 text-[#b4501f] border border-mandarin/40 px-3 py-1 rounded-full font-extrabold">
              {category.category}
            </span>
            <h1 className="text-3xl font-black mt-2 mb-2">{category.name}</h1>
            <p className="text-darktext/70 text-sm font-medium">{category.description}</p>
          </div>
        </div>

        {error && <div className="bg-applered/10 border border-applered/30 text-applered text-xs p-4 rounded-2xl mb-4 font-bold">{error}</div>}

        <form onSubmit={checkout} className="space-y-6">
          <div className="bg-white border-2 border-kiwi/40 rounded-3xl p-6 shadow-soft">
            <h2 className="text-lg font-black mb-4 flex items-center gap-2">
              <span className="w-8 h-8 bg-tropicana text-white rounded-full flex items-center justify-center text-sm font-extrabold">1</span>
              Data Penerima
            </h2>
            <div className={`grid grid-cols-1 ${category.serverCheck ? 'md:grid-cols-2' : ''} gap-4`}>
              <div>
                <label className="block text-xs font-extrabold text-darktext/60 mb-1">Username Roblox</label>
                <input
                  type="text"
                  placeholder="Cth: elfesera_player"
                  value={recipient}
                  onChange={(e) => setRecipient(e.target.value)}
                  required
                  className={inputClass}
                />
              </div>
              {category.serverCheck && (
                <div>
                  <label className="block text-xs font-extrabold text-darktext/60 mb-1">Server ID</label>
                  <input type="text" value={serverId} onChange={(e) => setServerId(e.target.value)} className={inputClass} />
                </div>
              )}
              <div>
                <label className="block text-xs font-extrabold text-darktext/60 mb-1">Email (opsional)</label>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
              </div>
              <div>
                <label className="block text-xs font-extrabold text-darktext/60 mb-1">No. WhatsApp (opsional)</label>
                <input type="text" value={phone} onChange={(e) => setPhone(e.target.value)} className={inputClass} />
              </div>
            </div>
          </div>

          <div className="bg-white border-2 border-kiwi/40 rounded-3xl p-6 shadow-soft">
            <h2 className="text-lg font-black mb-4 flex items-center gap-2">
              <span className="w-8 h-8 bg-tropicana text-white rounded-full flex items-center justify-center text-sm font-extrabold">2</span>
              Pilih Produk
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {category.products.map((p) => (
                <button
                  type="button"
                  key={p.id}
                  onClick={() => setProductId(p.id)}
                  className={`text-left border-2 rounded-2xl p-4 transition ${
                    productId === p.id
                      ? 'bg-candy/20 border-tropicana shadow-soft'
                      : 'bg-vanilla/60 border-kiwi/40 hover:border-kiwi'
                  }`}
                >
                  <div className="font-extrabold text-sm mb-2">{p.name}</div>
                  <div className="text-applered font-black text-base">{formatRupiah(p.price)}</div>
                </button>
              ))}
            </div>

            <div className="mt-5 flex items-center gap-3">
              <label className="text-xs font-extrabold text-darktext/60">Jumlah</label>
              <input
                type="number"
                min={1}
                max={10}
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, Math.min(10, Number(e.target.value) || 1)))}
                className="w-24 bg-white border-2 border-kiwi/50 focus:border-tropicana rounded-2xl px-3 py-2 text-sm font-bold outline-none"
              />
            </div>
          </div>

          <div className="bg-white border-2 border-kiwi/40 rounded-3xl p-6 shadow-soft">
            <h2 className="text-lg font-black mb-4 flex items-center gap-2">
              <span className="w-8 h-8 bg-tropicana text-white rounded-full flex items-center justify-center text-sm font-extrabold">3</span>
              Metode Pembayaran
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
              <button
                type="button"
                onClick={() => setPaymentMethod('GATEWAY')}
                className={`border-2 rounded-2xl p-4 text-left transition ${
                  paymentMethod === 'GATEWAY' ? 'bg-candy/20 border-tropicana shadow-soft' : 'bg-vanilla/60 border-kiwi/40'
                }`}
              >
                <div className="font-extrabold text-sm">Payment Gateway</div>
                <div className="text-xs text-darktext/60 font-medium">QRIS, transfer bank, e-wallet via Midtrans</div>
              </button>
              <button
                type="button"
                onClick={() => setPaymentMethod('WALLET')}
                className={`border-2 rounded-2xl p-4 text-left transition ${
                  paymentMethod === 'WALLET' ? 'bg-candy/20 border-tropicana shadow-soft' : 'bg-vanilla/60 border-kiwi/40'
                }`}
              >
                <div className="font-extrabold text-sm">Saldo Wallet</div>
                <div className="text-xs text-darktext/60 font-medium">
                  {isLoggedIn ? `Saldo: ${balance === null ? '...' : formatRupiah(balance)}` : 'Login diperlukan'}
                </div>
              </button>
            </div>

            <div className="border-t-2 border-kiwi/30 pt-4 space-y-2 text-sm mb-5">
              <div className="flex justify-between font-medium">
                <span className="text-darktext/60">Produk</span>
                <span className="font-extrabold">{selected ? selected.name : '-'}</span>
              </div>
              <div className="flex justify-between font-medium">
                <span className="text-darktext/60">Jumlah</span>
                <span className="font-extrabold">{quantity}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-darktext/60 font-medium">Total</span>
                <span className="font-black text-applered text-lg">{formatRupiah(subtotal)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-candy hover:bg-[#ffcf00] text-darktext font-black py-4 rounded-full transition shadow-candy disabled:opacity-50"
            >
              {loading ? 'Memproses...' : paymentMethod === 'WALLET' ? 'Bayar dengan Wallet' : 'Buat Pesanan & Bayar'}
            </button>
            {!isLoggedIn && (
              <p className="text-center text-xs text-darktext/60 mt-3 font-medium">
                Ingin pakai wallet?{' '}
                <Link href={`/login?next=/game/${slug}`} className="text-tropicana font-extrabold">
                  Login dulu
                </Link>
              </p>
            )}
          </div>
        </form>
      </div>
    </main>
  );
}
