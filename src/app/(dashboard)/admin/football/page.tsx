'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { footballAdminApi } from '@/lib/api';

export default function FootballLanding() {
    const [stats, setStats] = useState({ teams: 0, teamsPending: 0, matches: 0, matchesPending: 0, changeLogsPending: 0, dataSources: 0 });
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
        { label: 'Teams', value: stats.teams, sub: `${stats.teamsPending} pending verification`, href: '/admin/football/teams', icon: '🛡️', tone: 'from-blue-500 to-indigo-600' },
        { label: 'Matches', value: stats.matches, sub: `${stats.matchesPending} pending approval`, href: '/admin/football/matches', icon: '⚽', tone: 'from-orange-500 to-amber-500' },
        { label: 'Change Logs', value: stats.changeLogsPending, sub: 'pending approvals', href: '/admin/football/change-logs', icon: '📋', tone: 'from-violet-500 to-purple-600' },
        { label: 'Data Sources', value: stats.dataSources, sub: 'tracked sources', href: '/admin/football/data-sources', icon: '📡', tone: 'from-emerald-500 to-teal-600' },
    ];

    return (
        <div className="min-h-full space-y-7 rounded-[28px] bg-gradient-to-br from-slate-50 via-white to-orange-50/70 p-4 sm:p-7">
            <section className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-slate-950 via-slate-800 to-blue-900 p-6 text-white shadow-xl sm:p-8">
                <div className="absolute -right-12 -top-16 h-56 w-56 rounded-full bg-orange-400/20 blur-2xl" />
                <div className="absolute -bottom-24 right-1/3 h-48 w-48 rounded-full bg-blue-400/20 blur-2xl" />
                <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] text-blue-100">MAVO Operations</div>
                        <h1 className="text-3xl font-black tracking-tight sm:text-4xl">Football Control Centre</h1>
                        <p className="mt-2 max-w-2xl text-sm leading-6 text-white/70 sm:text-base">Manage teams, fixtures, match data and approval workflows from one place.</p>
                    </div>
                    <div className="flex h-20 w-20 items-center justify-center rounded-3xl border border-white/15 bg-white/10 text-5xl shadow-inner">⚽</div>
                </div>
            </section>
            <div className="flex items-end justify-between gap-3">
                <div><h2 className="text-xl font-extrabold text-slate-900 sm:text-2xl">Your football operations</h2><p className="mt-1 text-sm text-slate-500">Live overview of the football data workspace.</p></div>
                <span className="rounded-full bg-white px-3 py-1.5 text-xs font-bold text-slate-500 shadow-sm">Overview</span>
            </div>
            {loading ? <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-slate-500 shadow-sm">Inapakia...</div> : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {cards.map((card) => (
                        <Link key={card.label} href={card.href} className="group rounded-3xl border border-slate-200/80 bg-white p-5 shadow-[0_12px_35px_rgba(15,23,42,0.06)] transition duration-200 hover:-translate-y-1 hover:shadow-[0_20px_45px_rgba(15,23,42,0.12)]">
                            <div className="flex items-start justify-between">
                                <div className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${card.tone} text-2xl text-white shadow-lg`}>{card.icon}</div>
                                <span className="rounded-full bg-slate-50 px-3 py-1 text-xs font-bold text-slate-400 transition group-hover:bg-orange-50 group-hover:text-orange-600">Open ↗</span>
                            </div>
                            <div className="mt-6 text-sm font-bold uppercase tracking-wider text-slate-400">{card.label}</div>
                            <div className="mt-1 text-4xl font-black tracking-tight text-slate-900">{card.value}</div>
                            <div className="mt-2 text-sm font-medium text-slate-500">{card.sub}</div>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
}
