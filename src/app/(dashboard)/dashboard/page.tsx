'use client';

import { useEffect, useState } from 'react';
import { adminApi } from '@/lib/api';

interface DashboardData {
  users: { total: number; active: number };
  businesses: { total: number; pending: number; verified: number };
  products: { published: number };
  orders: { total: number };
  bookings: { total: number };
  subscriptions: { active: number };
  moderation: { pending: number };
  revenueByCurrency: { currency: string; totalMinor: string; transactionCount: number }[];
  countries: { isoCode: string; name: string; currencyCode: string; userCount: number }[];
}

function StatCard({
  label, value, sub, color = 'brand-primary',
}: { label: string; value: number | string; sub?: string; color?: string }) {
  return (
    <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm">
      <div className="text-sm text-gray-500">{label}</div>
      <div className={`text-3xl font-bold mt-1 text-${color}`}>{value}</div>
      {sub && <div className="text-xs text-gray-400 mt-1">{sub}</div>}
    </div>
  );
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi.dashboard()
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="text-gray-500">Inapakia dashboard...</div>;
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-4">
        <strong>Hitilafu:</strong> {error}
        <div className="text-xs mt-2">
          Hakikisha backend inafanya kazi (port 3100) na una role ya admin.
        </div>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="space-y-6">
      {/* Alert for pending items */}
      {(data.businesses.pending > 0 || data.moderation.pending > 0) && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 text-sm">
          <strong className="text-yellow-800">Kuna kazi inayosubiri:</strong>
          <span className="text-yellow-700 ml-2">
            {data.businesses.pending > 0 && `${data.businesses.pending} biashara zinahitaji uthibitisho · `}
            {data.moderation.pending > 0 && `${data.moderation.pending} ripoti zinahitaji uangalizi`}
          </span>
        </div>
      )}

      {/* Stats grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Users"
          value={data.users.total}
          sub={`${data.users.active} active`}
        />
        <StatCard
          label="Businesses"
          value={data.businesses.total}
          sub={`${data.businesses.verified} verified · ${data.businesses.pending} pending`}
        />
        <StatCard
          label="Orders"
          value={data.orders.total}
          sub={`${data.products.published} products`}
        />
        <StatCard
          label="Bookings"
          value={data.bookings.total}
          sub={`${data.subscriptions.active} active subscriptions`}
        />
      </div>

      {/* Revenue by currency (Section G — never mix currencies) */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
        <h2 className="font-semibold mb-4">Revenue by Currency</h2>
        {data.revenueByCurrency.length === 0 ? (
          <p className="text-sm text-gray-500">Hakuna revenue bado.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {data.revenueByCurrency.map((r) => (
              <div key={r.currency} className="bg-gray-50 rounded-lg p-4">
                <div className="text-xs text-gray-500">{r.currency}</div>
                <div className="text-2xl font-bold text-brand-primary mt-1">
                  {r.currency} {(Number(r.totalMinor) / 100).toLocaleString()}
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  {r.transactionCount} transactions
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Country comparison */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
        <h2 className="font-semibold mb-4">Country Comparison</h2>
        <table className="w-full text-sm">
          <thead className="text-gray-500 border-b">
            <tr>
              <th className="text-left py-2 font-medium">Country</th>
              <th className="text-left py-2 font-medium">Currency</th>
              <th className="text-right py-2 font-medium">Users</th>
            </tr>
          </thead>
          <tbody>
            {data.countries.map((c) => (
              <tr key={c.isoCode} className="border-b last:border-0">
                <td className="py-2">
                  <span className="font-medium">{c.name}</span>
                  <span className="text-gray-400 ml-2">({c.isoCode})</span>
                </td>
                <td className="py-2 text-gray-600">{c.currencyCode}</td>
                <td className="py-2 text-right">{c.userCount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
