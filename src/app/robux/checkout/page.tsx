'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import { apiFetch, formatRupiah, getToken, getUser } from '@/lib/api';

const RATE_FULL = 147;
const RATE_REMAINDER = 155;

const calcPrice = (n: number) => {
  const safe = Math.max(0, Math.floor(n));
  const full = Math.floor(safe / 100) * 100;
  const remainder = safe % 100;
  const fullCost = full * RATE_FULL;
  const remainderCost = remainder * RATE_REMAINDER;
  return { full, remainder, fullCost, remainderCost, total: fullCost + remainderCost };
};

const inputClass =
  'w-full bg-white border-2 border-kiwi/50 focus:border-tropicana rounded-2xl px-4 py-2.5 text-sm font-medium outline-none transition';

export default function RobuxCheckoutPage() {
  const router = useRouter();
  const [robux, setRobux] = useState(100);
  const [recipient, setRecipient] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'GATEWAY' | 'WALLET'>('GATEWAY');
  const [balance, setBalance] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const raw = new URLSearchParams(window.location.search).get('robux');
    const n = Math.floor(Number(raw));
    if (Number.isFinite(n) && n > 0) setRobux(n);
  }, []);

  useEffect(() => {
    if (!getToken()) return;
    const u = getUser();
    if (u?.email) setEmail(u.email);
    apiFetch('/wallet')
      .then((w) => setBalance(w.balance))
      .catch(() => setBalance(null));
  }, []);

  const calc = calcPrice(robux);
  const isLoggedIn = !!getToken();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!recipient.trim()) return setError('Username Roblox wajib diisi');
    if (robux < 10) return setError('Jumlah Robux minimal 10');

    if (paymentMethod === 'WALLET' && !isLoggedIn) {
      router.push(`/login?next=/robux/checkout?robux=${robux}`);
      return;
    }

    if (paymentMethod === 'WALLET' && balance !== null && balance < calc.total) {
      return setError('Saldo wallet tidak cukup. Silakan top up atau pilih Payment Gateway.');
    }

    setLoading(true);
    try {
      const order = await apiFetch('/orders', {
        method: 'POST',
        body: JSON.stringify({
          robuxAmount: robux,
          gameUserId: recipient,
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

  return (
    <main className="min-h-screen bg-vanilla text-darktext">
      <Navbar />

      <div className="max-w-3xl mx-auto px-6 py-10">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-black">Checkout Pemesanan Robux</h1>
          <Link href="/robux" className="text-xs font-bold text-tropicana hover:underline">
            ← Ubah Jumlah Robux
          </Link>
        </div>

        {error && <div className="bg-applered/10 border border-applered/30 text-applered text-xs p-4 rounded-2xl mb-6 font-bold">{error}</div>}

        <form onSubmit={submit} className="space-y-6">
          <div className="bg-white border-2 border-kiwi/40 rounded-3xl p-6 shadow-soft">
            <h2 className="text-base font-black mb-3">Ringkasan Pesanan</h2>
            <div className="bg-vanilla/60 rounded-2xl p-4 border border-kiwi/40 space-y-2 text-sm font-medium">
              <div className="flex justify-between">
                <span className="text-darktext/70">Jumlah Robux</span>
                <span className="font-extrabold text-base">{robux.toLocaleString('id-ID')} Robux</span>
              </div>
              <div className="flex justify-between border-t border-kiwi/40 pt-2 items-center">
                <span className="font-extrabold">Total Tagihan</span>
                <span className="font-black text-applered text-xl">{formatRupiah(calc.total)}</span>
              </div>
            </div>
          </div>

          <div className="bg-white border-2 border-kiwi/40 rounded-3xl p-6 shadow-soft">
            <h2 className="text-base font-black mb-4">Informasi Akun Roblox & Kontak</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-extrabold text-darktext/60 mb-1">
                  Username Akun Roblox <span className="text-applered">*</span>
                </label>
                <input
                  type="text"
                  placeholder="Cth: elfesera_player"
                  value={recipient}
                  onChange={(e) => setRecipient(e.target.value)}
                  required
                  className={inputClass}
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
          </div>

          <div className="bg-white border-2 border-kiwi/40 rounded-3xl p-6 shadow-soft">
            <h2 className="text-base font-black mb-4">Metode Pembayaran</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
              <button
                type="button"
                onClick={() => setPaymentMethod('GATEWAY')}
                className={`border-2 rounded-2xl p-4 text-left transition ${
                  paymentMethod === 'GATEWAY' ? 'bg-candy/20 border-tropicana shadow-soft' : 'bg-vanilla/60 border-kiwi/40'
                }`}
              >
                <div className="font-extrabold text-sm">Payment Gateway</div>
                <div className="text-xs text-darktext/60 font-medium">QRIS, BCA, Mandiri, e-wallet via Midtrans</div>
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

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-candy hover:bg-[#ffcf00] text-darktext font-black py-4 rounded-full transition shadow-candy text-base disabled:opacity-50"
            >
              {loading ? 'Memproses Pesanan...' : 'Konfirmasi & Bayar Sekarang'}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
