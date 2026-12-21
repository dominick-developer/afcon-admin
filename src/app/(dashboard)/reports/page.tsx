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
    <div className="space-y-4">
      <div className="flex gap-2">
        {['PENDING', 'RESOLVED', 'DISMISSED', ''].map((s) => (
          <button
            key={s || 'all'}
            onClick={() => setStatus(s)}
            className={`px-4 py-2 rounded-lg text-sm font-medium ${
              status === s
                ? 'bg-brand-primary text-white'
                : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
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
        <div key={r.id} className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
          <div className="flex justify-between">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs bg-gray-100 px-2 py-0.5 rounded">
                  {r.targetType}
                </span>
                <span className="font-medium">{r.reason}</span>
              </div>
              <div className="text-xs text-gray-500 mt-1">
                Target: {r.targetId.slice(0, 8)}...
              </div>
              {r.details && <p className="text-sm text-gray-600 mt-2">{r.details}</p>}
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
