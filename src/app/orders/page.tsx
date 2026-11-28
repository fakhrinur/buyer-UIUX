'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import { apiFetch, formatRupiah, getToken, statusClass, statusLabel } from '@/lib/api';

type Order = {
  id: string;
  invoiceNumber: string;
  status: string;
  total: number;
  gameUserId: string;
  createdAt: string;
  game: { name: string } | null;
  product: { name: string } | null;
  snapRedirectUrl: string | null;
};

export default function OrdersPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!getToken()) {
      router.replace('/login?next=/orders');
      return;
    }
    apiFetch('/my/orders')
      .then((data) => setOrders(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [router]);

  return (
    <main className="min-h-screen bg-vanilla text-darktext">
      <Navbar />
      <div className="max-w-4xl mx-auto px-6 py-10">
        <h1 className="text-2xl font-black mb-6">Riwayat Pesanan</h1>
        {error && <div className="bg-applered/10 border border-applered/30 text-applered text-xs p-4 rounded-2xl mb-4 font-bold">{error}</div>}
        {loading && <div className="text-darktext/60 text-sm font-bold">Memuat...</div>}
        {!loading && orders.length === 0 && <div className="text-darktext/50 text-sm font-bold">Belum ada pesanan.</div>}

        <div className="space-y-3">
          {orders.map((o) => (
            <div key={o.id} className="bg-white border-2 border-kiwi/40 rounded-3xl p-5 shadow-soft">
              <div className="flex flex-wrap justify-between gap-3 mb-3">
                <div>
                  <div className="font-mono text-xs text-darktext/60 font-bold">{o.invoiceNumber}</div>
                  <div className="text-xs text-darktext/50 font-medium">{new Date(o.createdAt).toLocaleString('id-ID')}</div>
                </div>
                <span className={`text-xs px-3 py-1 rounded-full border-2 font-extrabold ${statusClass(o.status)}`}>
                  {statusLabel[o.status] || o.status}
                </span>
              </div>
              <div className="flex flex-wrap justify-between items-center gap-3 text-sm">
                <div>
                  <div className="font-extrabold">
                    {o.game?.name} - {o.product?.name}
                  </div>
                  <div className="text-xs text-darktext/60 font-medium">Tujuan: {o.gameUserId}</div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-black text-applered">{formatRupiah(o.total)}</span>
                  {o.status === 'PENDING_PAYMENT' && o.snapRedirectUrl && (
                    <a
                      href={o.snapRedirectUrl}
                      target="_blank"
                      className="text-xs bg-candy hover:bg-[#ffcf00] text-darktext px-3 py-1.5 rounded-full font-extrabold"
                    >
                      Bayar
                    </a>
                  )}
                  <Link
                    href={`/checkout/${o.invoiceNumber}`}
                    className="text-xs bg-vanilla hover:bg-kiwi/30 border-2 border-kiwi/50 px-3 py-1.5 rounded-full font-bold"
                  >
                    Detail
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
