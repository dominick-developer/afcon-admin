'use client';
import { useEffect, useState, useCallback } from 'react';
import { teamRepAdminApi } from '@/lib/api';
import { Modal } from '@/components/ui/Modal';

export default function TeamRepsPage() {
    const [items, setItems] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [filter, setFilter] = useState('pending');
    const [rejectModal, setRejectModal] = useState<any | null>(null);
    const [reason, setReason] = useState('');

    const load = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);
            setItems(await teamRepAdminApi.applications(filter === 'all' ? undefined : filter));
        } catch (e: any) { setError(e.message); }
        finally { setLoading(false); }
    }, [filter]);

    useEffect(() => { load(); }, [load]);

    async function approve(id: string) {
        try { await teamRepAdminApi.approve(id); load(); }
        catch (e: any) { alert(e.message); }
    }

    async function reject() {
        if (!rejectModal) return;
        try {
            await teamRepAdminApi.reject(rejectModal.id, reason);
            setRejectModal(null); setReason(''); load();
        } catch (e: any) { alert(e.message); }
    }

    async function suspend(id: string) {
        if (!confirm('Suspend this representative?')) return;
        try { await teamRepAdminApi.suspend(id); load(); }
        catch (e: any) { alert(e.message); }
    }

    function statusBadge(s: string) {
        const colors: Record<string, string> = {
            pending: 'bg-yellow-100 text-yellow-700',
            active: 'bg-green-100 text-green-700',
            rejected: 'bg-red-100 text-red-700',
            suspended: 'bg-orange-100 text-orange-700',
            revoked: 'bg-gray-100 text-gray-700',
        };
        return (
            <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${colors[s] ?? 'bg-gray-100'}`}>
                {s}
            </span>
        );
    }

    function roleBadge(r: string) {
        const colors: Record<string, string> = {
            owner: 'bg-purple-100 text-purple-700',
            editor: 'bg-blue-100 text-blue-700',
            analyst: 'bg-gray-100 text-gray-700',
        };
        return (
            <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${colors[r] ?? 'bg-gray-100'}`}>
                {r}
            </span>
        );
    }

    return (
        <div className="space-y-7 rounded-3xl bg-gradient-to-br from-slate-50 via-white to-blue-50/70 p-4 md:p-7">
            <div>
                <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-slate-900">Team Representatives</h1>
                <p className="mt-2 max-w-2xl text-sm md:text-base leading-6 text-slate-500">
                    Applications for team ownership + staff invitations. Approve → user becomes active rep.
                </p>
            </div>

            <div>
                <select
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                    className="min-w-44 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
                >
                    <option value="pending">Pending</option>
                    <option value="active">Active</option>
                    <option value="rejected">Rejected</option>
                    <option value="suspended">Suspended</option>
                    <option value="revoked">Revoked</option>
                    <option value="all">All</option>
                </select>
            </div>

            {loading ? (
                <div className="rounded-2xl bg-white p-6 font-semibold text-slate-500 shadow-sm">Inapakia...</div>
            ) : error ? (
                <div className="bg-red-50 text-red-700 p-4 rounded-lg text-sm">{error}</div>
            ) : items.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white/80 p-10 text-center font-semibold text-slate-500">Hakuna applications.</div>
            ) : (
                <div className="overflow-x-auto rounded-2xl border border-slate-200/80 bg-white shadow-lg shadow-slate-200/50">
                    <table className="w-full text-sm">
                        <thead className="border-b border-slate-200 bg-slate-50/90">
                            <tr>
                                <th className="whitespace-nowrap px-4 py-4 text-left text-xs font-extrabold uppercase tracking-wider text-slate-500">Team</th>
                                <th className="text-left p-3 font-semibold">User</th>
                                <th className="text-left p-3 font-semibold">Role</th>
                                <th className="text-left p-3 font-semibold">Status</th>
                                <th className="text-left p-3 font-semibold">Submitted</th>
                                <th className="whitespace-nowrap px-4 py-4 text-right text-xs font-extrabold uppercase tracking-wider text-slate-500">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {items.map((r: any) => (
                                <tr key={r.id} className="border-b border-slate-100 transition hover:bg-blue-50/50 last:border-0">
                                    <td className="px-4 py-4 font-bold text-slate-800">
                                        {r.team?.name ?? '—'}
                                        {r.team?.code && (
                                            <span className="text-gray-400 text-xs ml-1">({r.team.code})</span>
                                        )}
                                    </td>
                                    <td className="px-4 py-4">
                                        <div className="text-sm">{r.user?.profile?.fullName || '—'}</div>
                                        <div className="text-xs text-gray-500">{r.user?.email ?? r.user?.phone ?? '—'}</div>
                                    </td>
                                    <td className="p-3">{roleBadge(r.role)}</td>
                                    <td className="p-3">{statusBadge(r.status)}</td>
                                    <td className="px-4 py-4 text-xs text-slate-500">
                                        {new Date(r.createdAt).toLocaleString()}
                                    </td>
                                    <td className="whitespace-nowrap px-4 py-4 text-right text-xs">
                                        {r.status === 'pending' && (
                                            <>
                                                <button
                                                    onClick={() => approve(r.id)}
                                                    className="text-green-600 hover:underline font-semibold"
                                                >Approve</button>
                                                <button
                                                    onClick={() => { setRejectModal(r); setReason(''); }}
                                                    className="text-red-600 hover:underline font-semibold"
                                                >Reject</button>
                                            </>
                                        )}
                                        {r.status === 'active' && (
                                            <button
                                                onClick={() => suspend(r.id)}
                                                className="text-orange-600 hover:underline font-semibold"
                                            >Suspend</button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            <Modal
                open={!!rejectModal}
                onClose={() => { setRejectModal(null); setReason(''); }}
                title="Reject Application"
                footer={
                    <>
                        <button
                            onClick={() => { setRejectModal(null); setReason(''); }}
                            className="px-4 py-2 text-sm border rounded-lg"
                        >Cancel</button>
                        <button
                            onClick={reject}
                            className="px-4 py-2 text-sm bg-red-600 text-white rounded-lg font-semibold"
                        >Reject</button>
                    </>
                }
            >
                <div className="space-y-3">
                    {rejectModal && (
                        <div className="text-sm bg-gray-50 p-3 rounded">
                            <div className="font-semibold">
                                {rejectModal.team?.name} — {rejectModal.user?.profile?.fullName || rejectModal.user?.email}
                            </div>
                            <div className="text-xs text-gray-500 mt-1">
                                Role requested: {rejectModal.role}
                            </div>
                        </div>
                    )}
                    <div>
                        <label className="text-xs text-gray-500 block mb-1">Reason</label>
                        <textarea
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            rows={3}
                            className="w-full border rounded-lg px-3 py-2 text-sm"
                            placeholder="Explain why this application is rejected..."
                        />
                    </div>
                </div>
            </Modal>
        </div>
    );
}