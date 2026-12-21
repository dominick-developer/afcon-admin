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
    <div className="space-y-4">
      <div className="flex gap-2">
        {['PENDING', 'VERIFIED', 'REJECTED', ''].map((s) => (
          <button
            key={s || 'all'}
            onClick={() => setStatus(s)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
              status === s
                ? 'bg-brand-primary text-white'
                : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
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
        <div key={b.id} className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
          <div className="flex justify-between items-start">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-lg">{b.name}</h3>
                <span className={`text-xs px-2 py-0.5 rounded-full ${STATUS_STYLE[b.status] ?? ''}`}>
                  {b.status}
                </span>
              </div>
              <div className="text-sm text-gray-500">
                {b.country?.name} · {b.profile?.email ?? b.profile?.phone ?? '-'}
              </div>
              {b.profile?.description && (
                <p className="text-sm text-gray-600 mt-2">{b.profile.description}</p>
              )}
            </div>
            {b.status === 'PENDING' && (
              <div className="flex gap-2">
                <button
                  onClick={() => verify(b.id, 'VERIFIED')}
                  className="px-3 py-1.5 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700"
                >
                  Verify
                </button>
                <button
                  onClick={() => verify(b.id, 'REJECTED')}
                  className="px-3 py-1.5 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700"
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
