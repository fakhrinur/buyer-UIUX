'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import {
  API,
  formatRupiah,
  paymentStatusLabel,
  deliveryStatusLabel,
  paymentStatusClass,
  deliveryStatusClass
} from '@/lib/api';

type Order = {
  id: string;
  invoiceNumber: string;
  status: string;
  deliveryStatus: string;
  total: number;
  subtotal: number;
  gameUserId: string;
  gameServerId: string | null;
  createdAt: string;
  game: { name: string } | null;
  items: { name: string; nominal: string; unitPrice: number; quantity: number; subtotal: number }[];
  payment: { provider: string; status: string; method: string | null; snapRedirectUrl: string | null } | null;
  snapRedirectUrl: string | null;
  adminNotes: string | null;
};

const deliverySteps = ['PENDING', 'PROCESSING', 'COMPLETED'];

export default function CheckoutPage() {
  const params = useParams();
  const invoice = params?.invoiceId as string;

  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const res = await fetch(`${API}/orders/${invoice}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Pesanan tidak ditemukan');
      setOrder(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [invoice]);

  useEffect(() => {
    if (!invoice) return;
    load();
    const timer = setInterval(load, 8000);
    return () => clearInterval(timer);
  }, [invoice, load]);

  if (loading) {
    return (
      <main className="min-h-screen bg-vanilla text-darktext">
        <Navbar />
        <div className="flex items-center justify-center py-32 text-darktext/60 text-sm font-bold">Memuat pesanan...</div>
      </main>
    );
  }

  if (!order) {
    return (
      <main className="min-h-screen bg-vanilla text-darktext">
        <Navbar />
        <div className="flex items-center justify-center py-32 text-darktext/60 text-sm font-bold">{error || 'Pesanan tidak ditemukan'}</div>
      </main>
    );
  }

  const payStatus = order.payment?.status || 'PENDING';
  const delivStatus = order.deliveryStatus || 'PENDING';
  const delivIndex = deliverySteps.indexOf(delivStatus);

  return (
    <main className="min-h-screen bg-vanilla text-darktext">
      <Navbar />
      <div className="max-w-xl mx-auto px-6 py-12">
        <div className="bg-white border-2 border-kiwi/40 rounded-3xl p-8 shadow-soft">
          <div className="text-center mb-6">
            <h1 className="text-2xl font-black mb-1">Status Transaksi</h1>
            <p className="text-darktext/60 text-xs font-mono font-bold">{order.invoiceNumber}</p>
          </div>

          <div className="grid grid-cols-2 gap-3 mb-6 bg-vanilla/60 p-4 rounded-2xl border border-kiwi/40 text-center">
            <div>
              <div className="text-[11px] font-extrabold text-darktext/60 mb-1">Status Pembayaran</div>
              <span className={`inline-block px-3 py-1 rounded-full text-xs font-black border-2 ${paymentStatusClass(payStatus)}`}>
                {paymentStatusLabel[payStatus] || payStatus}
              </span>
            </div>
            <div>
              <div className="text-[11px] font-extrabold text-darktext/60 mb-1">Status Pengiriman</div>
              <span className={`inline-block px-3 py-1 rounded-full text-xs font-black border-2 ${deliveryStatusClass(delivStatus)}`}>
                {deliveryStatusLabel[delivStatus] || delivStatus}
              </span>
            </div>
          </div>

          {delivIndex >= 0 && (
            <div className="mb-6">
              <div className="text-xs font-extrabold text-darktext/60 mb-3 text-center">Timeline Pengiriman Robux</div>
              <div className="flex items-center justify-between">
                {deliverySteps.map((s, i) => (
                  <div key={s} className="flex-1 flex flex-col items-center">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-black ${
                        i <= delivIndex ? 'bg-tropicana text-white shadow-soft' : 'bg-vanilla text-darktext/40 border-2 border-kiwi/40'
                      }`}
                    >
                      {i + 1}
                    </div>
                    <div className={`text-[10px] mt-1 text-center font-bold ${i <= delivIndex ? 'text-tropicana' : 'text-darktext/40'}`}>
                      {deliveryStatusLabel[s]}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-3 border-t-2 border-b-2 border-kiwi/30 py-4 mb-6 text-sm">
            <div className="flex justify-between font-medium">
              <span className="text-darktext/60">Layanan</span>
              <span className="font-extrabold">{order.game?.name}</span>
            </div>
            {order.items.map((it) => (
              <div key={it.name} className="flex justify-between font-medium">
                <span className="text-darktext/60">
                  {it.name} {it.quantity > 1 ? `x${it.quantity}` : ''}
                </span>
                <span className="font-extrabold">{formatRupiah(it.subtotal)}</span>
              </div>
            ))}
            <div className="flex justify-between font-medium">
              <span className="text-darktext/60">Username Roblox</span>
              <span className="font-extrabold">
                {order.gameUserId}
                {order.gameServerId ? ` (${order.gameServerId})` : ''}
              </span>
            </div>
            <div className="flex justify-between font-medium">
              <span className="text-darktext/60">Metode</span>
              <span className="font-extrabold">{order.payment?.provider === 'WALLET' ? 'Saldo Wallet' : 'Midtrans'}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-darktext/60 font-medium">Total Pembayaran</span>
              <span className="font-black text-applered text-lg">{formatRupiah(order.total)}</span>
            </div>
          </div>

          {payStatus === 'PENDING' && order.snapRedirectUrl && (
            <a
              href={order.snapRedirectUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="block w-full bg-candy hover:bg-[#ffcf00] text-darktext font-black py-4 rounded-full text-center transition shadow-candy mb-3"
            >
              Bayar Sekarang (Midtrans)
            </a>
          )}

          {payStatus === 'PENDING' && (
            <p className="text-center text-xs text-darktext/60 mb-3 font-medium">Status diperbarui otomatis setelah pembayaran diterima.</p>
          )}

          {order.adminNotes && (
            <div className="bg-vanilla border-2 border-kiwi/40 rounded-2xl p-3 text-xs text-darktext mb-3 font-medium">
              Catatan admin: {order.adminNotes}
            </div>
          )}

          <div className="space-y-2">
            <button
              onClick={load}
              className="w-full bg-tropicana hover:bg-[#688c10] text-white font-extrabold py-3 rounded-full transition text-sm shadow-soft"
            >
              Cek Status Terbaru
            </button>
            <Link
              href="/orders"
              className="block w-full bg-vanilla hover:bg-kiwi/30 text-darktext font-bold py-3 rounded-full text-center transition border-2 border-kiwi/50 text-sm"
            >
              Riwayat Pesanan
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
