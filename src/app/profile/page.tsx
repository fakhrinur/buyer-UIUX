'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import { apiFetch, formatRupiah, getToken, getUser, setSession, User } from '@/lib/api';

const inputClass =
  'w-full bg-white border-2 border-kiwi/50 focus:border-tropicana rounded-2xl px-4 py-2.5 text-sm font-medium outline-none transition';

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [balance, setBalance] = useState<number | null>(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [orderCount, setOrderCount] = useState<number | null>(null);

  useEffect(() => {
    if (!getToken()) {
      router.replace('/login?next=/profile');
      return;
    }
    const load = async () => {
      try {
        const [me, orders] = await Promise.all([apiFetch('/auth/me'), apiFetch('/my/orders')]);
        setUser(me.user);
        setName(me.user.name || '');
        setPhone(me.user.phone || '');
        setBalance(me.user.wallet?.balance ?? 0);
        setOrderCount(Array.isArray(orders) ? orders.length : 0);
      } catch (err: any) {
        setError(err.message);
      }
    };
    load();
  }, [router]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setLoading(true);
    try {
      const payload: Record<string, string> = { name, phone };
      if (newPassword) {
        payload.oldPassword = oldPassword;
        payload.newPassword = newPassword;
      }
      const res = await apiFetch('/auth/profile', {
        method: 'PUT',
        body: JSON.stringify(payload)
      });
      setUser(res.user);
      if (getToken()) setSession(getToken() as string, res.user);
      setOldPassword('');
      setNewPassword('');
      setNotice('Profil berhasil diperbarui.');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-vanilla text-darktext">
      <Navbar />
      <div className="max-w-3xl mx-auto px-6 py-10 space-y-6">
        <div className="bg-white border-2 border-kiwi/40 rounded-3xl p-6 md:p-8 shadow-soft">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 rounded-3xl bg-kiwi/40 flex items-center justify-center text-3xl shadow-soft">🍏</div>
            <div>
              <h1 className="text-2xl font-black">{user?.name || 'Profil Saya'}</h1>
              <p className="text-sm text-darktext/60 font-medium">{user?.email}</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-vanilla/60 border border-kiwi/40 rounded-2xl p-4">
              <div className="text-[11px] font-extrabold text-darktext/60">Saldo Wallet</div>
              <div className="text-lg font-black text-tropicana">{balance === null ? '...' : formatRupiah(balance)}</div>
            </div>
            <div className="bg-vanilla/60 border border-kiwi/40 rounded-2xl p-4">
              <div className="text-[11px] font-extrabold text-darktext/60">Total Pesanan</div>
              <div className="text-lg font-black">{orderCount === null ? '...' : orderCount}</div>
            </div>
          </div>
        </div>

        {error && <div className="bg-applered/10 border border-applered/30 text-applered text-xs p-4 rounded-2xl font-bold">{error}</div>}
        {notice && <div className="bg-kiwi/30 border border-tropicana/30 text-tropicana text-xs p-4 rounded-2xl font-bold">{notice}</div>}

        <form onSubmit={submit} className="bg-white border-2 border-kiwi/40 rounded-3xl p-6 shadow-soft space-y-4">
          <h2 className="text-lg font-black">Edit Data Akun</h2>
          <div>
            <label className="block text-xs font-extrabold text-darktext/60 mb-1">Nama Lengkap</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} required className={inputClass} />
          </div>
          <div>
            <label className="block text-xs font-extrabold text-darktext/60 mb-1">Email (tidak dapat diubah)</label>
            <input type="email" value={user?.email || ''} disabled className={`${inputClass} bg-vanilla/60 text-darktext/50`} />
          </div>
          <div>
            <label className="block text-xs font-extrabold text-darktext/60 mb-1">No. WhatsApp</label>
            <input type="text" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="08xxxxxxxxxx" className={inputClass} />
          </div>

          <div className="border-t-2 border-kiwi/30 pt-4">
            <h3 className="text-sm font-black mb-3">Ubah Password (opsional)</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-extrabold text-darktext/60 mb-1">Password Lama</label>
                <input type="password" value={oldPassword} onChange={(e) => setOldPassword(e.target.value)} className={inputClass} />
              </div>
              <div>
                <label className="block text-xs font-extrabold text-darktext/60 mb-1">Password Baru</label>
                <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} minLength={6} className={inputClass} />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-candy hover:bg-[#ffcf00] text-darktext font-black py-3.5 rounded-full transition shadow-candy text-sm disabled:opacity-50"
          >
            {loading ? 'Menyimpan...' : 'Simpan Perubahan'}
          </button>
        </form>
      </div>
    </main>
  );
}
