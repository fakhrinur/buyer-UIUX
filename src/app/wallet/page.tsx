'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import { apiFetch, formatRupiah, getToken } from '@/lib/api';

type Tx = {
  id: string;
  type: string;
  amount: number;
  balanceBefore: number;
  balanceAfter: number;
  description: string | null;
  referenceType: string | null;
  createdAt: string;
};

type Topup = {
  id: string;
  reference: string;
  amount: number;
  status: string;
  snapRedirectUrl: string | null;
  createdAt: string;
};

const presets = [20000, 50000, 100000, 250000, 500000];

export default function WalletPage() {
  const router = useRouter();
  const [balance, setBalance] = useState<number | null>(null);
  const [transactions, setTransactions] = useState<Tx[]>([]);
  const [topups, setTopups] = useState<Topup[]>([]);
  const [amount, setAmount] = useState<number | ''>(50000);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(false);

  const load = async () => {
    try {
      const [w, txs, tps] = await Promise.all([
        apiFetch('/wallet'),
        apiFetch('/wallet/transactions'),
        apiFetch('/wallet/topups')
      ]);
      setBalance(w.balance);
      setTransactions(txs);
      setTopups(tps);
    } catch (err: any) {
      setError(err.message);
    }
  };

  useEffect(() => {
    if (!getToken()) {
      router.replace('/login?next=/wallet');
      return;
    }
    load();
  }, [router]);

  const submitTopup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setLoading(true);
    try {
      const data = await apiFetch('/wallet/topup', {
        method: 'POST',
        body: JSON.stringify({ amount: Number(amount) })
      });
      setNotice(`Top up ${data.reference} dibuat. Lanjutkan pembayaran di halaman Midtrans.`);
      await load();
      if (data.snapRedirectUrl) window.open(data.snapRedirectUrl, '_blank');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-vanilla text-darktext">
      <Navbar />
      <div className="max-w-4xl mx-auto px-6 py-10 space-y-8">
        <div className="relative overflow-hidden bg-tropicana text-vanilla rounded-3xl p-8 shadow-soft">
          <div className="absolute -right-6 -top-6 w-32 h-32 bg-kiwi/40 rounded-full"></div>
          <div className="absolute right-16 -bottom-8 w-24 h-24 bg-candy/30 rounded-full"></div>
          <div className="relative">
            <div className="text-vanilla/80 text-xs font-extrabold mb-1">🍏 Saldo Wallet</div>
            <div className="text-4xl md:text-5xl font-black">{balance === null ? '...' : formatRupiah(balance)}</div>
          </div>
        </div>

        {error && <div className="bg-applered/10 border border-applered/30 text-applered text-xs p-4 rounded-2xl font-bold">{error}</div>}
        {notice && <div className="bg-kiwi/30 border border-tropicana/30 text-tropicana text-xs p-4 rounded-2xl font-bold">{notice}</div>}

        <div className="bg-white border-2 border-kiwi/40 rounded-3xl p-6 shadow-soft">
          <h2 className="text-lg font-black mb-4">Top Up Saldo</h2>
          <form onSubmit={submitTopup} className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {presets.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setAmount(p)}
                  className={`px-4 py-2 rounded-full text-sm font-extrabold border-2 transition ${
                    amount === p ? 'bg-candy/30 border-tropicana text-darktext' : 'bg-vanilla border-kiwi/50 text-darktext/70'
                  }`}
                >
                  {formatRupiah(p)}
                </button>
              ))}
            </div>
            <div>
              <label className="block text-xs font-extrabold text-darktext/60 mb-1">Nominal (min. Rp10.000)</label>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value === '' ? '' : Number(e.target.value))}
                min={10000}
                max={10000000}
                required
                className="w-full bg-white border-2 border-kiwi/50 focus:border-tropicana rounded-2xl px-4 py-2.5 text-sm font-bold outline-none transition"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-candy hover:bg-[#ffcf00] text-darktext font-black py-3.5 rounded-full transition text-sm shadow-candy disabled:opacity-50"
            >
              {loading ? 'Memproses...' : 'Top Up via Midtrans'}
            </button>
          </form>
        </div>

        <div className="bg-white border-2 border-kiwi/40 rounded-3xl p-6 shadow-soft">
          <h2 className="text-lg font-black mb-4">Riwayat Top Up</h2>
          <div className="space-y-2">
            {topups.length === 0 && <div className="text-darktext/50 text-sm font-bold">Belum ada top up.</div>}
            {topups.map((t) => (
              <div
                key={t.id}
                className="flex flex-wrap justify-between items-center gap-2 border-2 border-kiwi/30 bg-vanilla/50 rounded-2xl p-3 text-sm"
              >
                <div>
                  <div className="font-mono text-xs text-darktext/60 font-bold">{t.reference}</div>
                  <div className="text-xs text-darktext/50 font-medium">{new Date(t.createdAt).toLocaleString('id-ID')}</div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-extrabold">{formatRupiah(t.amount)}</span>
                  <span className="text-xs px-2.5 py-1 rounded-full bg-kiwi/40 text-tropicana font-extrabold">{t.status}</span>
                  {t.status === 'PENDING' && t.snapRedirectUrl && (
                    <a
                      href={t.snapRedirectUrl}
                      target="_blank"
                      className="text-xs bg-tropicana hover:bg-[#688c10] text-white font-extrabold px-3 py-1.5 rounded-full"
                    >
                      Bayar
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white border-2 border-kiwi/40 rounded-3xl p-6 shadow-soft">
          <h2 className="text-lg font-black mb-4">Mutasi Saldo</h2>
          <div className="space-y-2">
            {transactions.length === 0 && <div className="text-darktext/50 text-sm font-bold">Belum ada mutasi.</div>}
            {transactions.map((t) => (
              <div
                key={t.id}
                className="flex flex-wrap justify-between items-center gap-2 border-2 border-kiwi/30 bg-vanilla/50 rounded-2xl p-3 text-sm"
              >
                <div>
                  <div className="font-extrabold text-xs">{t.type}</div>
                  <div className="text-xs text-darktext/60 font-medium">{t.description}</div>
                  <div className="text-xs text-darktext/40 font-medium">{new Date(t.createdAt).toLocaleString('id-ID')}</div>
                </div>
                <div className="text-right">
                  <div className={`font-black ${t.amount >= 0 ? 'text-tropicana' : 'text-applered'}`}>
                    {t.amount >= 0 ? '+' : ''}
                    {formatRupiah(t.amount)}
                  </div>
                  <div className="text-xs text-darktext/50 font-medium">Saldo: {formatRupiah(t.balanceAfter)}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
