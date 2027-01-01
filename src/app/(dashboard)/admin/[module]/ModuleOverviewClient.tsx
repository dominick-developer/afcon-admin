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
        let active = true;
        setLoading(true);
        setError(null);
        setData(null);
        adminOverviewApi
            .getOverview(module)
            .then((d) => {
                if (!active) return;
                if (d.error) setError(d.error);
                else setData(d);
            })
            .catch((e) => {
                if (active) setError(e instanceof Error ? e.message : 'Unable to load module data');
            })
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => {
            active = false;
        };
    }, [module]);

    const title = MODULE_TITLES[module] ?? module;

    if (loading) return <div className="text-gray-500">Inapakia {title}...</div>;

    if (error) {
        return (
            <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-4">
                <strong>Hitilafu:</strong> {error}
            </div>
        );
    }

    if (!data) return null;

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
                <p className="text-sm text-gray-500 mt-1">
                    Read-only overview · data inasomwa kutoka backend
                </p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {data.stats.map((s, i) => (
                    <div
                        key={i}
                        className="dashboard-surface p-5"
                    >
                        <div className="text-xs text-gray-500">{s.label}</div>
                        <div
                            className={`text-2xl font-bold mt-1 ${COLOR_MAP[s.color ?? 'primary']}`}
                        >
                            {s.value}
                        </div>
                    </div>
                ))}
            </div>

            <div className="dashboard-surface overflow-hidden">
                <div className="max-w-full overflow-x-auto">
                <table className="min-w-[640px] w-full text-sm">
                    <thead className="bg-gray-50 border-b">
                        <tr>
                            {data.columns.map((c) => (
                                <th
                                    key={c}
                                    className="text-left px-4 py-3 font-medium text-gray-600"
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
                            <tr key={row.id} className="border-b last:border-0 hover:bg-gray-50">
                                {row.values.map((v, i) => (
                                    <td key={i} className="px-4 py-3 text-gray-700">
                                        {v}
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
                </div>
            </div>

            {data.items.length > 0 && (
                <div className="text-xs text-gray-400 text-center">
                    Showing {data.items.length} most recent items
                </div>
            )}
        </div>
    );
}