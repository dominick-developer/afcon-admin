'use client';

import { useEffect, useState } from 'react';
import { adminApi } from '@/lib/api';

const STATUS_STYLE: Record<string, string> = {
  PENDING: 'bg-yellow-100 text-yellow-700',
  RESOLVED: 'bg-green-100 text-green-700',
  DISMISSED: 'bg-gray-100 text-gray-600',
  REVIEWED: 'bg-blue-100 text-blue-700',
};

export default function ReportsPage() {
  const [items, setItems] = useState<any[]>([]);
  const [status, setStatus] = useState('PENDING');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    adminApi.reports(status || undefined)
      .then((r) => setItems(r ?? []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, [status]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2 rounded-2xl border border-[#e7ebf1] bg-white p-3 shadow-[0_8px_28px_rgba(16,35,63,0.04)]">
        {['PENDING', 'RESOLVED', 'DISMISSED', ''].map((s) => (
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

      {loading && <div className="text-gray-500">Inapakia...</div>}
      {!loading && items.length === 0 && (
        <div className="bg-white rounded-xl p-8 text-center text-gray-500">Hakuna ripoti.</div>
      )}

      {items.map((r) => (
        <div key={r.id} className="rounded-2xl border border-[#e7ebf1] bg-white p-5 shadow-[0_8px_28px_rgba(16,35,63,0.045)]">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs bg-gray-100 px-2 py-0.5 rounded">
                  {r.targetType}
                </span>
                <span className="font-semibold text-[#172b4d]">{r.reason}</span>
              </div>
              <div className="mt-2 text-xs text-[#8793a5]">
                Target: {r.targetId.slice(0, 8)}...
              </div>
              {r.details && <p className="mt-3 text-sm leading-6 text-[#536176]">{r.details}</p>}
            </div>
            <span className={`text-xs px-2 py-1 h-fit rounded-full ${STATUS_STYLE[r.status] ?? ''}`}>
              {r.status}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
