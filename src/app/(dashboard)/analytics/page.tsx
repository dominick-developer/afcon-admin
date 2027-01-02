'use client';
import { useEffect, useState } from 'react';
import { analyticsAdminApi } from '@/lib/api';

interface Overview {
    users: {
        total: number; new7d: number; new30d: number; active7d: number; active30d: number;
        totalFans: number; activeFans30d: number; newFans7d: number; engagementRate: number;
    };
    teams: { total: number; verified: number; pending: number };
    matches: { total: number; published: number; pending: number; live: number };
    players: number;
    follows: number;
    reminders: number;
    notifications: { total: number; unread: number; readRate: number };
    community: { posts: number; comments: number };
    news: { total: number; published: number; pending: number };
    partners: { total: number; active: number };
    teamReps: { total: number; active: number; pending: number };
    announcements: { pending: number };
    changeLogs: { total: number; pending: number };
    events: { total: number; upcoming: number; registrations: number };
}

function StatCard({ label, value, sub, color }: {
    label: string; value: number | string; sub?: string; color?: string;
}) {
    return (
        <div className="rounded-2xl border border-[#e7ebf1] bg-white p-5 shadow-[0_8px_28px_rgba(16,35,63,0.045)] transition hover:-translate-y-0.5 hover:shadow-[0_14px_34px_rgba(16,35,63,0.08)]">
            <div className="text-sm text-gray-500">{label}</div>
            <div className={`text-3xl font-bold mt-1 ${color ?? 'text-brand-primary'}`}>{value}</div>
            {sub && <div className="text-xs text-gray-400 mt-1">{sub}</div>}
        </div>
    );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <div className="rounded-2xl border border-[#e7ebf1] bg-white p-5 shadow-[0_8px_28px_rgba(16,35,63,0.04)]">
            <h2 className="text-sm font-bold text-gray-800 mb-3">{title}</h2>
            {children}
        </div>
    );
}

export default function AnalyticsPage() {
    const [data, setData] = useState<Overview | null>(null);
    const [growth, setGrowth] = useState<{ date: string; count: number }[]>([]);
    const [topTeams, setTopTeams] = useState<any[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const [days, setDays] = useState(30);

    useEffect(() => {
        setLoading(true);
        Promise.all([
            analyticsAdminApi.overview(),
            analyticsAdminApi.userGrowth(days),
            analyticsAdminApi.topTeams(10),
        ])
            .then(([ov, gr, tt]) => {
                setData(ov);
                setGrowth(gr);
                setTopTeams(tt);
            })
            .catch((e) => setError(e.message))
            .finally(() => setLoading(false));
    }, [days]);

    if (loading) {
        return <div className="text-gray-500">Inapakia analytics...</div>;
    }
    if (error) {
        return (
            <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-4">
                <strong>Hitilafu:</strong> {error}
                <div className="text-xs mt-2">Hakikisha una role ya admin/data_verifier/football_editor.</div>
            </div>
        );
    }
    if (!data) return null;

    const maxGrowth = Math.max(...growth.map((d) => d.count), 1);
    const maxFollowers = Math.max(...topTeams.map((t: any) => t._count?.followers ?? 0), 1);

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-extrabold tracking-tight text-[#172b4d]">Analytics</h1>
                <p className="mt-1 text-sm leading-6 text-[#718096]">
                    MAVO FAN — users, engagement, data quality, and content metrics.
                </p>
            </div>

            {/* ── KPI Cards ── */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    label="Fans (Total)"
                    value={data.users.totalFans}
                    sub={`${data.users.activeFans30d} active (30d) · ${data.users.engagementRate}%`}
                />
                <StatCard
                    label="New Fans (7d)"
                    value={data.users.newFans7d}
                    sub={`${data.users.new30d} in 30 days`}
                />
                <StatCard
                    label="Teams"
                    value={data.teams.total}
                    sub={`${data.teams.verified} verified · ${data.teams.pending} pending`}
                />
                <StatCard
                    label="Matches"
                    value={data.matches.total}
                    sub={`${data.matches.published} published · ${data.matches.pending} pending · ${data.matches.live} live`}
                />
            </div>

            {/* ── User Growth Chart ── */}
            <Section title="User Growth">
                <div className="flex items-center justify-between mb-3">
                    <div className="text-xs text-gray-500">
                        Daily new users over last {days} days
                    </div>
                    <div className="flex gap-1">
                        {[7, 30, 60].map((d) => (
                            <button
                                key={d}
                                onClick={() => setDays(d)}
                                className={`px-2 py-1 text-xs rounded ${days === d
                                        ? 'bg-brand-primary text-white font-semibold'
                                        : 'bg-gray-100 text-gray-600'
                                    }`}
                            >
                                {d}d
                            </button>
                        ))}
                    </div>
                </div>
                <div className="flex h-40 items-end gap-1 rounded-xl bg-[#f7f9fc] px-3 pt-4">
                    {growth.map((d) => {
                        const height = (d.count / maxGrowth) * 100;
                        return (
                            <div
                                key={d.date}
                                className="flex-1 rounded-t-md bg-brand-primary transition hover:opacity-75"
                                style={{ height: `${Math.max(height, 2)}%` }}
                                title={`${d.date}: ${d.count} new users`}
                            />
                        );
                    })}
                </div>
                <div className="flex justify-between text-xs text-gray-400 mt-2">
                    <span>{growth[0]?.date}</span>
                    <span>{growth[growth.length - 1]?.date}</span>
                </div>
            </Section>

            {/* ── Top Teams ── */}
            <Section title="Top Followed Teams">
                {topTeams.length === 0 ? (
                    <div className="text-gray-500 text-sm">Hakuna teams.</div>
                ) : (
                    <div className="space-y-4">
                        {topTeams.map((t: any, i: number) => {
                            const followers = t._count?.followers ?? 0;
                            const pct = (followers / maxFollowers) * 100;
                            return (
                                <div key={t.id} className="flex items-center gap-3">
                                    <div className="w-6 text-xs text-gray-500 font-semibold">#{i + 1}</div>
                                    <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center text-xs font-bold text-brand-primary">
                                        {t.code ?? '?'}
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex items-center justify-between mb-1">
                                            <div className="text-sm font-semibold">{t.name}</div>
                                            <div className="text-xs text-gray-500">{followers} followers</div>
                                        </div>
                                        <div className="h-2 overflow-hidden rounded-full bg-[#edf1f6]">
                                            <div
                                                className="h-full bg-brand-primary rounded"
                                                style={{ width: `${pct}%` }}
                                            />
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </Section>

            {/* ── Engagement ── */}
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                <Section title="Engagement">
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <div className="text-xs text-gray-500">Team Follows</div>
                            <div className="text-2xl font-bold text-brand-primary">{data.follows}</div>
                        </div>
                        <div>
                            <div className="text-xs text-gray-500">Match Reminders</div>
                            <div className="text-2xl font-bold text-brand-primary">{data.reminders}</div>
                        </div>
                        <div>
                            <div className="text-xs text-gray-500">Community Posts</div>
                            <div className="text-2xl font-bold text-brand-primary">{data.community.posts}</div>
                        </div>
                        <div>
                            <div className="text-xs text-gray-500">Comments</div>
                            <div className="text-2xl font-bold text-brand-primary">{data.community.comments}</div>
                        </div>
                    </div>
                </Section>

                <Section title="Notifications">
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <div className="text-xs text-gray-500">Total Sent</div>
                            <div className="text-2xl font-bold text-brand-primary">{data.notifications.total}</div>
                        </div>
                        <div>
                            <div className="text-xs text-gray-500">Unread</div>
                            <div className="text-2xl font-bold text-orange-600">{data.notifications.unread}</div>
                        </div>
                        <div className="col-span-2">
                            <div className="text-xs text-gray-500">Read Rate</div>
                            <div className="flex items-center gap-2 mt-1">
                                <div className="flex-1 h-2 bg-gray-100 rounded overflow-hidden">
                                    <div
                                        className="h-full bg-brand-primary rounded"
                                        style={{ width: `${data.notifications.readRate}%` }}
                                    />
                                </div>
                                <div className="text-sm font-bold text-brand-primary">
                                    {data.notifications.readRate}%
                                </div>
                            </div>
                        </div>
                    </div>
                </Section>
            </div>

            {/* ── Content & Partners ── */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Section title="News & Content">
                    <div className="grid grid-cols-3 gap-3">
                        <div>
                            <div className="text-xs text-gray-500">Total</div>
                            <div className="text-2xl font-bold text-brand-primary">{data.news.total}</div>
                        </div>
                        <div>
                            <div className="text-xs text-gray-500">Published</div>
                            <div className="text-2xl font-bold text-green-600">{data.news.published}</div>
                        </div>
                        <div>
                            <div className="text-xs text-gray-500">Pending</div>
                            <div className="text-2xl font-bold text-yellow-600">{data.news.pending}</div>
                        </div>
                    </div>
                </Section>

                <Section title="Media Partners">
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <div className="text-xs text-gray-500">Total</div>
                            <div className="text-2xl font-bold text-brand-primary">{data.partners.total}</div>
                        </div>
                        <div>
                            <div className="text-xs text-gray-500">Active</div>
                            <div className="text-2xl font-bold text-green-600">{data.partners.active}</div>
                        </div>
                    </div>
                </Section>
            </div>

            {/* ── Team Reps ── */}
            <Section title="Team Representatives">
                <div className="grid grid-cols-3 gap-3">
                    <div>
                        <div className="text-xs text-gray-500">Total</div>
                        <div className="text-2xl font-bold text-brand-primary">{data.teamReps.total}</div>
                    </div>
                    <div>
                        <div className="text-xs text-gray-500">Active</div>
                        <div className="text-2xl font-bold text-green-600">{data.teamReps.active}</div>
                    </div>
                    <div>
                        <div className="text-xs text-gray-500">Pending Applications</div>
                        <div className="text-2xl font-bold text-yellow-600">{data.teamReps.pending}</div>
                    </div>
                </div>
            </Section>

            {/* ── Data Quality (alert if pending > 0) ── */}
            <Section title="Data Quality">
                <div className="grid grid-cols-3 gap-3">
                    <div>
                        <div className="text-xs text-gray-500">Total Change Logs</div>
                        <div className="text-2xl font-bold text-brand-primary">{data.changeLogs.total}</div>
                    </div>
                    <div>
                        <div className="text-xs text-gray-500">Pending Approvals</div>
                        <div className={`text-2xl font-bold ${data.changeLogs.pending > 0 ? 'text-orange-600' : 'text-gray-400'}`}>
                            {data.changeLogs.pending}
                        </div>
                    </div>
                    <div>
                        <div className="text-xs text-gray-500">Pending Announcements</div>
                        <div className={`text-2xl font-bold ${data.announcements.pending > 0 ? 'text-orange-600' : 'text-gray-400'}`}>
                            {data.announcements.pending}
                        </div>
                    </div>
                </div>
                {(data.changeLogs.pending > 0 || data.announcements.pending > 0) && (
                    <div className="mt-4 bg-orange-50 border border-orange-200 text-orange-800 rounded-lg p-3 text-xs">
                        <strong>Action needed:</strong> Kuna approvals zinazosubiri. Angalia{' '}
                        <a href="/admin/football/change-logs" className="underline font-semibold">
                            Football Change Logs
                        </a>{' '}
                        au{' '}
                        <a href="/admin/team-announcements" className="underline font-semibold">
                            Team Announcements
                        </a>.
                    </div>
                )}
            </Section>

            {/* ── Events ── */}
            <Section title="Events & Ticketing">
                <div className="grid grid-cols-3 gap-3">
                    <div>
                        <div className="text-xs text-gray-500">Total Events</div>
                        <div className="text-2xl font-bold text-brand-primary">{data.events.total}</div>
                    </div>
                    <div>
                        <div className="text-xs text-gray-500">Upcoming</div>
                        <div className="text-2xl font-bold text-green-600">{data.events.upcoming}</div>
                    </div>
                    <div>
                        <div className="text-xs text-gray-500">Registrations</div>
                        <div className="text-2xl font-bold text-brand-primary">{data.events.registrations}</div>
                    </div>
                </div>
            </Section>
        </div>
    );
}