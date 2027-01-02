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
  const valueColorClasses: Record<string, string> = {
    'brand-primary': 'text-[#07824f]',
    'brand-dark': 'text-[#10233f]',
    'brand-accent': 'text-[#b88922]',
    'brand-danger': 'text-[#c44f4f]',
    'brand-warning': 'text-[#d98a28]',
  };
  const valueColorClass = valueColorClasses[color] ?? 'text-[#10233f]';

  return (
    <div className="group relative overflow-hidden rounded-2xl border border-[#e7ebf1] bg-white p-5 shadow-[0_8px_28px_rgba(16,35,63,0.045)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_34px_rgba(16,35,63,0.09)]">
      <div className="text-[11px] font-semibold uppercase tracking-[0.09em] text-[#7b8797]">{label}</div>
      <div className={`mt-3 text-[30px] font-extrabold tracking-[-0.04em] ${valueColorClass}`}>{value}</div>
      {sub && <div className="mt-1 text-xs font-medium text-[#8b97a8]">{sub}</div>}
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
    return <div className="text-sm font-medium text-[#778397]">Inapakia dashboard...</div>;
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-red-700">
        <strong>Hitilafu:</strong> {error}
        <div className="text-xs mt-2">
          Hakikisha backend inafanya kazi (port 3100) na una role ya admin.
        </div>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="space-y-7">
      {/* Alert for pending items */}
      {(data.businesses.pending > 0 || data.moderation.pending > 0) && (
        <div className="flex items-start gap-3 rounded-2xl border border-[#f2dfae] bg-gradient-to-r from-[#fff9e9] to-white p-4 text-sm shadow-[0_5px_20px_rgba(16,35,63,0.035)]">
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
      <div className="rounded-2xl border border-[#e7ebf1] bg-white p-5 shadow-[0_8px_28px_rgba(16,35,63,0.045)] md:p-6">
        <h2 className="mb-5 text-base font-bold tracking-tight text-[#10233f]">Revenue by Currency</h2>
        {data.revenueByCurrency.length === 0 ? (
          <p className="text-sm text-gray-500">Hakuna revenue bado.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {data.revenueByCurrency.map((r) => (
              <div key={r.currency} className="rounded-xl border border-[#e9edf2] bg-[#f7f9fb] p-4">
                <div className="text-xs text-gray-500">{r.currency}</div>
                <div className="mt-2 text-2xl font-extrabold tracking-tight text-[#07824f]">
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
        <div className="overflow-x-auto"><table className="w-full min-w-[480px] text-sm">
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
