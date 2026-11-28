'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import { API, formatRupiah } from '@/lib/api';

const RATE_FULL = 147;
const RATE_REMAINDER = 155;
const POPULAR = [100, 200, 500, 1000, 2000, 5000];

type Calc = {
  full: number;
  remainder: number;
  fullCost: number;
  remainderCost: number;
  total: number;
};

const calcPrice = (n: number): Calc => {
  const safe = Math.max(0, Math.floor(n));
  const full = Math.floor(safe / 100) * 100;
  const remainder = safe % 100;
  const fullCost = full * RATE_FULL;
  const remainderCost = remainder * RATE_REMAINDER;
  return { full, remainder, fullCost, remainderCost, total: fullCost + remainderCost };
};

export default function RobuxOrderPage() {
  const router = useRouter();
  const [robux, setRobux] = useState(100);
  const [min, setMin] = useState(10);
  const [max, setMax] = useState(100000);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch(`${API}/pricing/flexible?robux=100`)
      .then((res) => res.json())
      .then((data) => {
        if (data.minRobux) setMin(data.minRobux);
        if (data.maxRobux) setMax(data.maxRobux);
      })
      .catch(() => undefined);
  }, []);

  const calc = calcPrice(robux);
  const valid = Number.isInteger(robux) && robux >= min && robux <= max;

  const setAmount = (value: number) => {
    if (Number.isNaN(value)) return;
    setRobux(Math.floor(value));
  };

  const adjust = (delta: number) => {
    setAmount(Math.min(max, Math.max(min, robux + delta)));
  };

  const continueCheckout = () => {
    if (!valid) {
      setError(`Jumlah Robux harus bilangan bulat antara ${min} dan ${max.toLocaleString('id-ID')}`);
      return;
    }
    router.push(`/robux/checkout?robux=${robux}`);
  };

  return (
    <main className="min-h-screen bg-vanilla text-darktext">
      <Navbar />

      <div className="max-w-4xl mx-auto px-6 py-10">
        <div className="bg-white border-2 border-kiwi/40 rounded-3xl p-6 md:p-8 shadow-soft mb-6">
          <div className="flex flex-col md:flex-row items-center gap-5">
            <div className="w-24 h-24 rounded-3xl bg-kiwi/40 flex items-center justify-center text-5xl shadow-soft">🟢</div>
            <div className="text-center md:text-left">
              <span className="text-xs bg-mandarin/20 text-[#b4501f] border border-mandarin/40 px-3 py-1 rounded-full font-extrabold">
                Flexible Pricing
              </span>
              <h1 className="text-3xl font-black mt-2 mb-1">Beli Robux Sesukamu</h1>
              <p className="text-darktext/70 text-sm font-medium">
                Tentukan jumlah Robux sendiri. Harga otomatis menyesuaikan jumlah yang kamu pilih.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <div className="lg:col-span-3 space-y-6">
            <div className="bg-white border-2 border-kiwi/40 rounded-3xl p-6 shadow-soft">
              <h2 className="text-lg font-black mb-4">Atur Jumlah Robux</h2>

              <div className="flex items-center justify-center gap-3 mb-5">
                <button
                  type="button"
                  onClick={() => adjust(-10)}
                  disabled={robux <= min}
                  className="w-12 h-12 rounded-full bg-vanilla border-2 border-kiwi/50 text-2xl font-black hover:bg-kiwi/30 disabled:opacity-40 transition"
                >
                  −
                </button>
                <div className="flex-1 max-w-[220px]">
                  <input
                    type="number"
                    min={min}
                    max={max}
                    step={1}
                    value={robux}
                    onChange={(e) => setAmount(Number(e.target.value))}
                    className="w-full text-center bg-white border-2 border-kiwi/50 focus:border-tropicana rounded-2xl px-4 py-3 text-2xl font-black outline-none transition"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => adjust(10)}
                  disabled={robux >= max}
                  className="w-12 h-12 rounded-full bg-candy border-2 border-tropicana/30 text-2xl font-black hover:bg-[#ffcf00] disabled:opacity-40 transition shadow-soft"
                >
                  +
                </button>
              </div>

              <input
                type="range"
                min={min}
                max={max}
                step={1}
                value={Math.min(max, Math.max(min, robux || min))}
                onChange={(e) => setAmount(Number(e.target.value))}
                className="w-full h-2 rounded-full accent-tropicana cursor-pointer"
              />
              <div className="flex justify-between text-[11px] font-bold text-darktext/50 mt-1">
                <span>{min.toLocaleString('id-ID')} Robux</span>
                <span>{max.toLocaleString('id-ID')} Robux</span>
              </div>

              <div className="mt-5">
                <div className="text-xs font-extrabold text-darktext/60 mb-2">Nominal Populer</div>
                <div className="flex flex-wrap gap-2">
                  {POPULAR.filter((p) => p >= min && p <= max).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setAmount(p)}
                      className={`px-4 py-2 rounded-full text-sm font-extrabold border-2 transition ${
                        robux === p
                          ? 'bg-candy/30 border-tropicana text-darktext'
                          : 'bg-vanilla border-kiwi/50 text-darktext/70 hover:border-kiwi'
                      }`}
                    >
                      {p.toLocaleString('id-ID')} Robux
                    </button>
                  ))}
                </div>
              </div>

              {error && (
                <div className="mt-4 bg-applered/10 border border-applered/30 text-applered text-xs p-3 rounded-2xl font-bold">{error}</div>
              )}
            </div>

            <div className="bg-white border-2 border-kiwi/40 rounded-3xl p-6 shadow-soft">
              <h2 className="text-lg font-black mb-4">Rincian Perhitungan</h2>
              <div className="space-y-2 text-sm font-medium">
                <div className="flex justify-between border-t-2 border-kiwi/30 pt-3 items-center">
                  <span className="text-darktext/60">Total</span>
                  <span className="text-2xl font-black text-applered">{formatRupiah(calc.total)}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2">
            <div className="bg-tropicana text-vanilla rounded-3xl p-6 shadow-soft sticky top-24">
              <div className="text-vanilla/80 text-xs font-extrabold mb-1">Jumlah Robux</div>
              <div className="text-3xl font-black mb-4">{robux.toLocaleString('id-ID')} Robux</div>

              <div className="bg-white/10 rounded-2xl p-4 mb-4 text-sm font-bold text-vanilla/90">
                Harga sudah otomatis dihitung sesuai jumlah Robux yang kamu pilih.
              </div>

              <div className="flex justify-between items-center mb-5">
                <span className="text-sm font-bold text-vanilla/80">Total Bayar</span>
                <span className="text-2xl font-black text-candy">{formatRupiah(calc.total)}</span>
              </div>

              <button
                type="button"
                onClick={continueCheckout}
                disabled={!valid}
                className="w-full bg-candy hover:bg-[#ffcf00] text-darktext font-black py-4 rounded-full transition shadow-candy disabled:opacity-50"
              >
                Lanjut ke Checkout
              </button>
              <p className="text-center text-[11px] text-vanilla/70 font-medium mt-3">
                Harga dihitung ulang oleh backend saat pesanan dibuat.
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
