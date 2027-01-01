'use client';

import { useEffect, useState } from 'react';
import { adminApi } from '@/lib/api';

export default function AuditLogsPage() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  useEffect(() => {
    setLoading(true);
    adminApi.auditLogs({ page })
      .then((res) => setItems(res.items ?? []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, [page]);

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="max-w-full overflow-x-auto"><table className="min-w-[640px] w-full text-sm">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Time</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Action</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Resource</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Actor</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr><td colSpan={4} className="text-center py-8 text-gray-400">Inapakia...</td></tr>
            )}
            {!loading && items.length === 0 && (
              <tr><td colSpan={4} className="text-center py-8 text-gray-400">Hakuna audit logs.</td></tr>
            )}
            {items.map((log) => (
              <tr key={log.id} className="border-b last:border-0">
                <td className="px-4 py-3 text-gray-500 text-xs">
                  {new Date(log.createdAt).toLocaleString()}
                </td>
                <td className="px-4 py-3">
                  <span className="font-mono text-xs bg-gray-100 px-2 py-0.5 rounded">
                    {log.action}
                  </span>
                </td>
                <td className="px-4 py-3 text-gray-600">
                  {log.resourceType}
                  {log.resourceId && (
                    <span className="text-xs text-gray-400 ml-1">({log.resourceId.slice(0, 8)})</span>
                  )}
                </td>
                <td className="px-4 py-3 text-xs text-gray-500">
                  {log.actorId?.slice(0, 8) ?? '-'}
                </td>
              </tr>
            ))}
          </tbody>
        </table></div>
      </div>

      <div className="flex justify-end gap-2">
        <button
          disabled={page <= 1}
          onClick={() => setPage((p) => p - 1)}
          className="px-3 py-1.5 border rounded disabled:opacity-50 text-sm"
        >
          ← Prev
        </button>
        <span className="px-3 py-1.5 text-sm">Ukurasa {page}</span>
        <button
          disabled={items.length < 50}
          onClick={() => setPage((p) => p + 1)}
          className="px-3 py-1.5 border rounded disabled:opacity-50 text-sm"
        >
          Next →
        </button>
      </div>
    </div>
  );
}
