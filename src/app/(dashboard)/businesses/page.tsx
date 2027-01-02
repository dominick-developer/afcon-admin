'use client';

import { useEffect, useState } from 'react';
import { adminApi } from '@/lib/api';

const STATUS_STYLE: Record<string, string> = {
  PENDING: 'bg-yellow-100 text-yellow-700',
  VERIFIED: 'bg-green-100 text-green-700',
  REJECTED: 'bg-red-100 text-red-700',
  SUSPENDED: 'bg-gray-100 text-gray-600',
};

export default function BusinessesPage() {
  const [items, setItems] = useState<any[]>([]);
  const [status, setStatus] = useState('PENDING');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const res = await adminApi.businesses({ status: status || undefined });
      setItems(res.items ?? []);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, [status]);

  async function verify(id: string, s: 'VERIFIED' | 'REJECTED') {
    const notes = prompt(`Sababu (optional):`) ?? undefined;
    try {
      await adminApi.verifyBusiness(id, s, notes);
      load();
    } catch (e: any) {
      alert(e.message);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2 rounded-2xl border border-[#e7ebf1] bg-white p-3 shadow-[0_8px_28px_rgba(16,35,63,0.04)]">
        {['PENDING', 'VERIFIED', 'REJECTED', ''].map((s) => (
          <button
            key={s || 'all'}
            onClick={() => setStatus(s)}
            className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
              status === s
                ? 'bg-brand-primary text-white'
                : 'border border-[#e2e8f0] bg-[#f8fafc] text-[#536176] hover:bg-[#eef2f7]'
            }`}
          >
            {s || 'All'}
          </button>
        ))}
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 text-sm">{error}</div>
      )}

      {loading && <div className="text-gray-500">Inapakia...</div>}

      {!loading && items.length === 0 && (
        <div className="bg-white rounded-xl p-8 text-center text-gray-500">
          Hakuna biashara kwenye status hii.
        </div>
      )}

      {items.map((b) => (
        <div key={b.id} className="rounded-2xl border border-[#e7ebf1] bg-white p-5 shadow-[0_8px_28px_rgba(16,35,63,0.045)] transition hover:-translate-y-0.5 hover:shadow-[0_14px_34px_rgba(16,35,63,0.08)]">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold tracking-tight text-[#172b4d]">{b.name}</h3>
                <span className={`text-xs px-2 py-0.5 rounded-full ${STATUS_STYLE[b.status] ?? ''}`}>
                  {b.status}
                </span>
              </div>
              <div className="mt-1 text-sm text-[#718096]">
                {b.country?.name} · {b.profile?.email ?? b.profile?.phone ?? '-'}
              </div>
              {b.profile?.description && (
                <p className="mt-3 max-w-3xl text-sm leading-6 text-[#536176]">{b.profile.description}</p>
              )}
            </div>
            {b.status === 'PENDING' && (
              <div className="flex gap-2">
                <button
                  onClick={() => verify(b.id, 'VERIFIED')}
                  className="rounded-xl bg-[#07824f] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#066b41]"
                >
                  Verify
                </button>
                <button
                  onClick={() => verify(b.id, 'REJECTED')}
                  className="rounded-xl bg-[#c44f4f] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#a93e3e]"
                >
                  Reject
                </button>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
