'use client';
import { useEffect, useState, useCallback } from 'react';
import { footballAdminApi } from '@/lib/api';
import { Modal } from '@/components/ui/Modal';

export default function TeamsPage() {
    const [teams, setTeams] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [search, setSearch] = useState('');
    const [filter, setFilter] = useState<string>('all');

    const [editModal, setEditModal] = useState<{ open: boolean; team: any | null }>({ open: false, team: null });
    const [verifyModal, setVerifyModal] = useState<{ open: boolean; team: any | null; status: string; reason: string }>({ open: false, team: null, status: 'verified', reason: '' });
    const [form, setForm] = useState({ name: '', code: '', teamType: 'CLUB', logoUrl: '' });

    const load = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);
            const params: any = {};
            if (search) params.search = search;
            if (filter !== 'all') params.verificationStatus = filter;
            const data = await footballAdminApi.teams(params);
            setTeams(data);
        } catch (e: any) {
            setError(e.message);
        } finally {
            setLoading(false);
        }
    }, [search, filter]);

    useEffect(() => { load(); }, [load]);

    function openEdit(team: any) {
        if (team) {
            setForm({ name: team.name, code: team.code ?? '', teamType: team.teamType ?? 'CLUB', logoUrl: team.logoUrl ?? '' });
            setEditModal({ open: true, team });
        } else {
            setForm({ name: '', code: '', teamType: 'CLUB', logoUrl: '' });
            setEditModal({ open: true, team: null });
        }
    }

    async function saveTeam() {
        try {
            if (editModal.team) {
                await footballAdminApi.updateTeam(editModal.team.id, form);
            } else {
                await footballAdminApi.createTeam({ ...form, countryId: undefined });
            }
            setEditModal({ open: false, team: null });
            load();
        } catch (e: any) {
            alert(e.message);
        }
    }

    async function submitVerify() {
        if (!verifyModal.team) return;
        try {
            await footballAdminApi.verifyTeam(verifyModal.team.id, verifyModal.status, verifyModal.reason || undefined);
            setVerifyModal({ open: false, team: null, status: 'verified', reason: '' });
            load();
        } catch (e: any) {
            alert(e.message);
        }
    }

    function statusBadge(status: string) {
        const colors: Record<string, string> = {
            verified: 'bg-green-100 text-green-700',
            pending: 'bg-yellow-100 text-yellow-700',
            rejected: 'bg-red-100 text-red-700',
        };
        return <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${colors[status] ?? 'bg-gray-100 text-gray-700'}`}>{status}</span>;
    }

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold">Teams</h1>
                <button onClick={() => openEdit(null)} className="bg-brand-primary text-white px-4 py-2 rounded-lg text-sm font-semibold">+ New Team</button>
            </div>

            <div className="flex gap-2">
                <input
                    type="text"
                    placeholder="Search by name or code..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="border border-gray-200 rounded-lg px-3 py-2 text-sm flex-1"
                />
                <select value={filter} onChange={(e) => setFilter(e.target.value)} className="border border-gray-200 rounded-lg px-3 py-2 text-sm">
                    <option value="all">All statuses</option>
                    <option value="verified">Verified</option>
                    <option value="pending">Pending</option>
                    <option value="rejected">Rejected</option>
                </select>
            </div>

            {loading ? (
                <div className="text-gray-500">Inapakia...</div>
            ) : error ? (
                <div className="bg-red-50 text-red-700 p-4 rounded-lg text-sm">{error}</div>
            ) : teams.length === 0 ? (
                <div className="text-gray-500 p-4 text-center">Hakuna timu.</div>
            ) : (
                <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                    <div className="max-w-full overflow-x-auto"><table className="min-w-[640px] w-full text-sm">
                        <thead className="bg-gray-50 border-b">
                            <tr>
                                <th className="text-left p-3 font-semibold">Name</th>
                                <th className="text-left p-3 font-semibold">Code</th>
                                <th className="text-left p-3 font-semibold">Type</th>
                                <th className="text-left p-3 font-semibold">Country</th>
                                <th className="text-left p-3 font-semibold">Status</th>
                                <th className="text-left p-3 font-semibold">Followers</th>
                                <th className="text-right p-3 font-semibold">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {teams.map((t: any) => (
                                <tr key={t.id} className="border-b last:border-0">
                                    <td className="p-3 font-medium">{t.name}</td>
                                    <td className="p-3 text-gray-500">{t.code ?? '—'}</td>
                                    <td className="p-3 text-gray-500">{t.teamType ?? '—'}</td>
                                    <td className="p-3 text-gray-500">{t.country?.isoCode ?? '—'}</td>
                                    <td className="p-3">{statusBadge(t.verificationStatus)}</td>
                                    <td className="p-3 text-gray-500">{t._count?.followers ?? 0}</td>
                                    <td className="p-3 text-right space-x-2">
                                        <button onClick={() => openEdit(t)} className="text-blue-600 hover:underline text-xs font-semibold">Edit</button>
                                        <button onClick={() => setVerifyModal({ open: true, team: t, status: t.verificationStatus === 'verified' ? 'pending' : 'verified', reason: '' })} className="text-orange-600 hover:underline text-xs font-semibold">
                                            {t.verificationStatus === 'verified' ? 'Unverify' : 'Verify'}
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table></div>
                </div>
            )}

            <Modal
                open={editModal.open}
                onClose={() => setEditModal({ open: false, team: null })}
                title={editModal.team ? 'Edit Team' : 'New Team'}
                footer={
                    <>
                        <button onClick={() => setEditModal({ open: false, team: null })} className="px-4 py-2 text-sm border rounded-lg">Cancel</button>
                        <button onClick={saveTeam} className="px-4 py-2 text-sm bg-brand-primary text-white rounded-lg font-semibold">Save</button>
                    </>
                }
            >
                <div className="space-y-3">
                    <div>
                        <label className="text-xs text-gray-500 block mb-1">Name</label>
                        <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" />
                    </div>
                    <div>
                        <label className="text-xs text-gray-500 block mb-1">Code (3 letters)</label>
                        <input type="text" maxLength={3} value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} className="w-full border rounded-lg px-3 py-2 text-sm" />
                    </div>
                    <div>
                        <label className="text-xs text-gray-500 block mb-1">Type</label>
                        <select value={form.teamType} onChange={(e) => setForm({ ...form, teamType: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm">
                            <option value="CLUB">Club</option>
                            <option value="NATIONAL">National</option>
                        </select>
                    </div>
                    <div>
                        <label className="text-xs text-gray-500 block mb-1">Logo URL (optional)</label>
                        <input type="text" value={form.logoUrl} onChange={(e) => setForm({ ...form, logoUrl: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" />
                    </div>
                </div>
            </Modal>

            <Modal
                open={verifyModal.open}
                onClose={() => setVerifyModal({ open: false, team: null, status: 'verified', reason: '' })}
                title={`Verify: ${verifyModal.team?.name ?? ''}`}
                footer={
                    <>
                        <button onClick={() => setVerifyModal({ open: false, team: null, status: 'verified', reason: '' })} className="px-4 py-2 text-sm border rounded-lg">Cancel</button>
                        <button onClick={submitVerify} className="px-4 py-2 text-sm bg-brand-primary text-white rounded-lg font-semibold">Submit</button>
                    </>
                }
            >
                <div className="space-y-3">
                    <div>
                        <label className="text-xs text-gray-500 block mb-1">Status</label>
                        <select value={verifyModal.status} onChange={(e) => setVerifyModal({ ...verifyModal, status: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm">
                            <option value="verified">Verified</option>
                            <option value="pending">Pending</option>
                            <option value="rejected">Rejected</option>
                        </select>
                    </div>
                    <div>
                        <label className="text-xs text-gray-500 block mb-1">Reason (optional)</label>
                        <textarea value={verifyModal.reason} onChange={(e) => setVerifyModal({ ...verifyModal, reason: e.target.value })} rows={3} className="w-full border rounded-lg px-3 py-2 text-sm" />
                    </div>
                </div>
            </Modal>
        </div>
    );
}