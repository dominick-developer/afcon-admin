'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { footballAdminApi } from '@/lib/api';

export default function FootballLanding() {
    const [stats, setStats] = useState({
        teams: 0, teamsPending: 0,
        matches: 0, matchesPending: 0,
        changeLogsPending: 0,
        dataSources: 0,
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        Promise.all([
            footballAdminApi.teams().catch(() => []),
            footballAdminApi.matches().catch(() => []),
            footballAdminApi.changeLogs('PENDING').catch(() => []),
            footballAdminApi.dataSources().catch(() => []),
        ]).then(([teams, matches, changeLogs, sources]) => {
            setStats({
                teams: teams.length,
                teamsPending: teams.filter((t: any) => t.verificationStatus !== 'verified').length,
                matches: matches.length,
                matchesPending: matches.filter((m: any) => m.dataStatus === 'PENDING_APPROVAL').length,
                changeLogsPending: changeLogs.length,
                dataSources: sources.length,
            });
        }).finally(() => setLoading(false));
    }, []);

    const cards = [
        { label: 'Teams', value: stats.teams, sub: `${stats.teamsPending} pending verification`, href: '/admin/football/teams' },
        { label: 'Matches', value: stats.matches, sub: `${stats.matchesPending} pending approval`, href: '/admin/football/matches' },
        { label: 'Change Logs', value: stats.changeLogsPending, sub: 'pending approvals', href: '/admin/football/change-logs' },
        { label: 'Data Sources', value: stats.dataSources, sub: 'tracked sources', href: '/admin/football/data-sources' },
    ];

    return (
        <div className="space-y-4">
            <h1 className="text-2xl font-bold">Football Management</h1>
            <p className="text-gray-500 text-sm">
                Manual football data — teams, matches, and maker-checker approvals.
            </p>
            {loading ? (
                <div className="text-gray-500">Inapakia...</div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {cards.map((c) => (
                        <Link
                            key={c.label}
                            href={c.href}
                            className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm hover:shadow-md transition"
                        >
                            <div className="text-sm text-gray-500">{c.label}</div>
                            <div className="text-3xl font-bold mt-1 text-brand-primary">{c.value}</div>
                            <div className="text-xs text-gray-400 mt-1">{c.sub}</div>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
}