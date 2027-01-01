'use client';

import { useEffect, useState } from 'react';
import { adminApi } from '@/lib/api';

interface UserRow {
  id: string;
  email?: string;
  phone?: string;
  status: string;
  fullName?: string;
  country?: string;
  roles: string[];
  createdAt: string;
}

const STATUS_COLORS: Record<string, string> = {
  ACTIVE: 'bg-green-100 text-green-700',
  PENDING: 'bg-yellow-100 text-yellow-700',
  SUSPENDED: 'bg-red-100 text-red-700',
  DEACTIVATED: 'bg-gray-100 text-gray-600',
};

export default function UsersPage() {
  const [items, setItems] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const res = await adminApi.users({
        page, search: search || undefined, status: status || undefined,
      });
      setItems(res.items ?? []);
      setTotal(res.meta?.total ?? 0);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, [page, status]);

  async function updateStatus(id: string, newStatus: string) {
    const reason = prompt('Sababu ya mabadiliko (optional):') ?? undefined;
    try {
      await adminApi.updateUserStatus(id, newStatus, reason);
      load();
    } catch (e: any) {
      alert(`Imeshindikana: ${e.message}`);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-2 flex-wrap">
        <input
          type="text"
          placeholder="Tafuta email au simu..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && (setPage(1), load())}
          className="flex-1 min-w-[200px] px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-primary outline-none"
        />
        <select
          value={status}
          onChange={(e) => { setStatus(e.target.value); setPage(1); }}
          className="px-4 py-2 border border-gray-300 rounded-lg"
        >
          <option value="">Status zote</option>
          <option value="ACTIVE">Active</option>
          <option value="PENDING">Pending</option>
          <option value="SUSPENDED">Suspended</option>
          <option value="DEACTIVATED">Deactivated</option>
        </select>
        <button
          onClick={() => { setPage(1); load(); }}
          className="px-4 py-2 bg-brand-primary text-white rounded-lg hover:bg-brand-dark"
        >
          Tafuta
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 text-sm">
          {error}
        </div>
      )}

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="max-w-full overflow-x-auto"><table className="min-w-[640px] w-full text-sm">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-gray-600">User</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Roles</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Status</th>
              <th className="text-right px-4 py-3 font-medium text-gray-600">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr><td colSpan={4} className="text-center py-8 text-gray-400">Inapakia...</td></tr>
            )}
            {!loading && items.length === 0 && (
              <tr><td colSpan={4} className="text-center py-8 text-gray-400">Hakuna users.</td></tr>
            )}
            {items.map((u) => (
              <tr key={u.id} className="border-b last:border-0 hover:bg-gray-50">
                <td className="px-4 py-3">
                  <div className="font-medium">{u.fullName ?? '(no name)'}</div>
                  <div className="text-xs text-gray-500">{u.email ?? u.phone}</div>
                  {u.country && <div className="text-xs text-gray-400">{u.country}</div>}
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-1 flex-wrap">
                    {u.roles.map((r) => (
                      <span key={r} className="text-xs bg-gray-100 px-2 py-0.5 rounded">
                        {r}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${STATUS_COLORS[u.status] ?? 'bg-gray-100'}`}>
                    {u.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <select
                    value=""
                    onChange={(e) => e.target.value && updateStatus(u.id, e.target.value)}
                    className="text-xs border rounded px-2 py-1"
                  >
                    <option value="">Badilisha...</option>
                    <option value="ACTIVE">Activate</option>
                    <option value="SUSPENDED">Suspend</option>
                    <option value="DEACTIVATED">Deactivate</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table></div>
      </div>

      <div className="flex justify-between items-center text-sm text-gray-600">
        <div>Jumla: {total} users</div>
        <div className="flex gap-2">
          <button disabled={page <= 1} onClick={() => setPage(p => p - 1)} className="px-3 py-1 border rounded disabled:opacity-50">← Prev</button>
          <span className="px-3 py-1">Ukurasa {page}</span>
          <button disabled={items.length < 20} onClick={() => setPage(p => p + 1)} className="px-3 py-1 border rounded disabled:opacity-50">Next →</button>
        </div>
      </div>
    </div>
  );
}
