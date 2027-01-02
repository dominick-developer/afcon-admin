'use client';

import { useEffect, useState } from 'react';
import { adminOverviewApi } from '@/lib/api';

interface Overview {
    module: string;
    stats: { label: string; value: number | string; color?: string }[];
    columns: string[];
    items: { id: string; values: string[] }[];
    error?: string;
}

const MODULE_TITLES: Record<string, string> = {
    football: 'Football Management',
    tourism: 'Tourism Management',
    marketplace: 'Marketplace',
    accommodation: 'Accommodation',
    transport: 'Transport',
    events: 'Events',
    community: 'Community',
    opportunities: 'Opportunities',
    advertisements: 'Advertisements',
    subscriptions: 'Subscriptions',
    payments: 'Payments',
    notifications: 'Notifications',
    content: 'Content Management',
    administration: 'Administration',
};

const COLOR_MAP: Record<string, string> = {
    primary: 'text-brand-primary',
    danger: 'text-red-600',
    warning: 'text-yellow-600',
    success: 'text-green-600',
};

export default function ModuleOverviewClient({ module }: { module: string }) {
    const [data, setData] = useState<Overview | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!module) return;
        setLoading(true);
        adminOverviewApi
            .getOverview(module)
            .then((d) => {
                if (d.error) setError(d.error);
                else setData(d);
            })
            .catch((e) => setError(e.message))
            .finally(() => setLoading(false));
    }, [module]);

    const title = MODULE_TITLES[module] ?? module;

    if (loading) return <div className="rounded-3xl bg-gradient-to-br from-slate-50 to-blue-50 p-8 text-lg font-semibold text-slate-500 shadow-sm">Inapakia {title}...</div>;

    if (error) {
        return (
            <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-4">
                <strong>Hitilafu:</strong> {error}
            </div>
        );
    }

    if (!data) return null;

    return (
        <div className="space-y-7 rounded-3xl bg-gradient-to-br from-slate-50 via-white to-blue-50/70 p-4 md:p-7">
            <div>
                <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 md:text-4xl">{title}</h1>
                <p className="mt-2 text-sm leading-6 text-slate-500 md:text-base">
                    Read-only overview · data inasomwa kutoka backend
                </p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {data.stats.map((s, i) => (
                    <div
                        key={i}
                        className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-md shadow-slate-200/40 transition duration-200 hover:-translate-y-1 hover:shadow-xl"
                    >
                        <div className="text-xs font-bold uppercase tracking-wider text-slate-500">{s.label}</div>
                        <div
                            className={`text-2xl font-bold mt-1 ${COLOR_MAP[s.color ?? 'primary']}`}
                        >
                            {s.value}
                        </div>
                    </div>
                ))}
            </div>

            <div className="overflow-x-auto rounded-2xl border border-slate-200/80 bg-white shadow-lg shadow-slate-200/50">
                <table className="w-full text-sm">
                    <thead className="border-b border-slate-200 bg-slate-50/90">
                        <tr>
                            {data.columns.map((c) => (
                                <th
                                    key={c}
                                    className="whitespace-nowrap px-5 py-4 text-left text-xs font-extrabold uppercase tracking-wider text-slate-500"
                                >
                                    {c}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {data.items.length === 0 && (
                            <tr>
                                <td
                                    colSpan={data.columns.length}
                                    className="text-center py-8 text-gray-400"
                                >
                                    Hakuna data bado.
                                </td>
                            </tr>
                        )}
                        {data.items.map((row) => (
                            <tr key={row.id} className="border-b border-slate-100 transition hover:bg-blue-50/50 last:border-0">
                                {row.values.map((v, i) => (
                                    <td key={i} className="px-5 py-4 text-sm font-medium text-slate-700">
                                        {v}
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {data.items.length > 0 && (
                <div className="text-center text-xs font-semibold text-slate-400">
                    Showing {data.items.length} most recent items
                </div>
            )}
        </div>
    );
}