export const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export type User = {
  id: string;
  name: string;
  email: string;
  role: string;
  wallet?: { id: string; balance: number } | null;
};

export const getToken = () => (typeof window === 'undefined' ? null : localStorage.getItem('elf_token'));

export const getUser = (): User | null => {
  if (typeof window === 'undefined') return null;
  const raw = localStorage.getItem('elf_user');
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

export const setSession = (token: string, user: User) => {
  localStorage.setItem('elf_token', token);
  localStorage.setItem('elf_user', JSON.stringify(user));
  window.dispatchEvent(new Event('auth-change'));
};

export const clearSession = () => {
  localStorage.removeItem('elf_token');
  localStorage.removeItem('elf_user');
  window.dispatchEvent(new Event('auth-change'));
};

export const apiFetch = async (path: string, options: RequestInit = {}) => {
  const token = getToken();
  const res = await fetch(API + path, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {})
    }
  });
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) throw new Error((data && data.error) || 'Terjadi kesalahan');
  return data;
};

export const formatRupiah = (value: number | string) => `Rp ${Number(value).toLocaleString('id-ID')}`;

export const statusLabel: Record<string, string> = {
  PENDING_PAYMENT: 'Menunggu Pembayaran',
  PAID: 'Dibayar',
  PROCESSING: 'Diproses',
  COMPLETED: 'Selesai',
  FAILED: 'Gagal',
  CANCELLED: 'Dibatalkan',
  REFUNDED: 'Refund'
};

export const statusClass = (status: string) => {
  if (status === 'COMPLETED') return 'bg-kiwi/40 text-tropicana border-tropicana/30';
  if (status === 'PAID' || status === 'PROCESSING') return 'bg-candy/40 text-[#8a6d00] border-candy';
  if (status === 'PENDING_PAYMENT') return 'bg-mandarin/20 text-[#b4501f] border-mandarin/40';
  return 'bg-applered/10 text-applered border-applered/30';
};

export const paymentStatusLabel: Record<string, string> = {
  PENDING: 'Menunggu Pembayaran',
  SUCCESS: 'Lunas',
  FAILED: 'Gagal',
  EXPIRED: 'Kedaluwarsa',
  REFUNDED: 'Refund'
};

export const deliveryStatusLabel: Record<string, string> = {
  PENDING: 'Menunggu Pengiriman',
  PROCESSING: 'Sedang Diproses',
  COMPLETED: 'Robux Terkirim',
  CANCELLED: 'Dibatalkan'
};

export const paymentStatusClass = (status?: string | null) => {
  if (status === 'SUCCESS') return 'bg-kiwi/40 text-tropicana border-tropicana/30';
  if (status === 'PENDING') return 'bg-mandarin/20 text-[#b4501f] border-mandarin/40';
  return 'bg-applered/10 text-applered border-applered/30';
};

export const deliveryStatusClass = (status?: string | null) => {
  if (status === 'COMPLETED') return 'bg-kiwi/40 text-tropicana border-tropicana/30';
  if (status === 'PROCESSING') return 'bg-candy/40 text-[#8a6d00] border-candy';
  if (status === 'PENDING') return 'bg-mandarin/20 text-[#b4501f] border-mandarin/40';
  return 'bg-applered/10 text-applered border-applered/30';
};
