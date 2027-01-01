'use client';
import { useEffect, useState, useCallback } from 'react';
import { teamAnnouncementsAdminApi } from '@/lib/api';
import { Modal } from '@/components/ui/Modal';

export default function TeamAnnouncementsPage() {
    const [items, setItems] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [filter, setFilter] = useState('pending');
    const [viewModal, setViewModal] = useState<any | null>(null);
    const [rejectModal, setRejectModal] = useState<any | null>(null);
    const [reason, setReason] = useState('');

    const load = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);
            setItems(await teamAnnouncementsAdminApi.list(filter === 'all' ? undefined : filter));
        } catch (e: any) { setError(e.message); }
        finally { setLoading(false); }
    }, [filter]);

    useEffect(() => { load(); }, [load]);

    async function approve(id: string) {
        try {
            await teamAnnouncementsAdminApi.approve(id);
            setViewModal(null); load();
        } catch (e: any) { alert(e.message); }
    }

    async function reject() {
        if (!rejectModal) return;
        try {
            await teamAnnouncementsAdminApi.reject(rejectModal.id, reason);
            setRejectModal(null); setReason(''); load();
        } catch (e: any) { alert(e.message); }
    }

    function statusBadge(s: string) {
        const colors: Record<string, string> = {
            pending: 'bg-yellow-100 text-yellow-700',
            published: 'bg-green-100 text-green-700',
            rejected: 'bg-red-100 text-red-700',
        };
        return (
            <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${colors[s] ?? 'bg-gray-100'}`}>
                {s}
            </span>
        );
    }

    return (
        <div className="space-y-4">
            <div>
                <h1 className="text-2xl font-bold">Team Announcements</h1>
                <p className="text-gray-500 text-sm">
                    Announcements submitted by team representatives — review and publish.
                </p>
            </div>

            <div>
                <select
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                    className="border border-gray-200 rounded-lg px-3 py-2 text-sm"
                >
                    <option value="pending">Pending</option>
                    <option value="published">Published</option>
                    <option value="rejected">Rejected</option>
                    <option value="all">All</option>
                </select>
            </div>

            {loading ? (
                <div className="text-gray-500">Inapakia...</div>
            ) : error ? (
                <div className="bg-red-50 text-red-700 p-4 rounded-lg text-sm">{error}</div>
            ) : items.length === 0 ? (
                <div className="text-gray-500 p-4 text-center">Hakuna announcements.</div>
            ) : (
                <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                    <div className="max-w-full overflow-x-auto"><table className="min-w-[640px] w-full text-sm">
                        <thead className="bg-gray-50 border-b">
                            <tr>
                                <th className="text-left p-3 font-semibold">Title</th>
                                <th className="text-left p-3 font-semibold">Team</th>
                                <th className="text-left p-3 font-semibold">Submitted by</th>
                                <th className="text-left p-3 font-semibold">Status</th>
                                <th className="text-left p-3 font-semibold">Submitted</th>
                                <th className="text-right p-3 font-semibold">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {items.map((a: any) => (
                                <tr key={a.id} className="border-b last:border-0">
                                    <td className="p-3 font-medium max-w-xs truncate">{a.title}</td>
                                    <td className="p-3 text-gray-500 text-xs">
                                        {a.team?.name ?? '—'}
                                    </td>
                                    <td className="p-3 text-gray-500 text-xs">
                                        {a.submittedByUser?.email ?? '—'}
                                    </td>
                                    <td className="p-3">{statusBadge(a.status)}</td>
                                    <td className="p-3 text-gray-500 text-xs">
                                        {new Date(a.createdAt).toLocaleString()}
                                    </td>
                                    <td className="p-3 text-right space-x-2 text-xs">
                                        <button
                                            onClick={() => setViewModal(a)}
                                            className="text-blue-600 hover:underline font-semibold"
                                        >View</button>
                                        {a.status === 'pending' && (
                                            <>
                                                <button
                                                    onClick={() => approve(a.id)}
                                                    className="text-green-600 hover:underline font-semibold"
                                                >Approve</button>
                                                <button
                                                    onClick={() => { setRejectModal(a); setReason(''); }}
                                                    className="text-red-600 hover:underline font-semibold"
                                                >Reject</button>
                                            </>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table></div>
                </div>
            )}

            <Modal
                open={!!viewModal}
                onClose={() => setViewModal(null)}
                title="Announcement"
                footer={
                    viewModal?.status === 'pending' ? (
                        <>
                            <button
                                onClick={() => setViewModal(null)}
                                className="px-4 py-2 text-sm border rounded-lg"
                            >Close</button>
                            <button
                                onClick={() => approve(viewModal.id)}
                                className="px-4 py-2 text-sm bg-green-600 text-white rounded-lg font-semibold"
                            >Approve & Publish</button>
                        </>
                    ) : (
                        <button
                            onClick={() => setViewModal(null)}
                            className="px-4 py-2 text-sm border rounded-lg"
                        >Close</button>
                    )
                }
            >
                {viewModal && (
                    <div className="space-y-3">
                        <div className="text-xs text-gray-500">
                            {viewModal.team?.name} · by {viewModal.submittedByUser?.email ?? '—'}
                        </div>
                        <h3 className="font-bold text-lg">{viewModal.title}</h3>
                        {viewModal.coverUrl && (
                            <img
                                src={viewModal.coverUrl}
                                alt=""
                                className="w-full rounded-lg max-h-64 object-cover"
                            />
                        )}
                        <div className="text-sm whitespace-pre-wrap">{viewModal.body}</div>
                    </div>
                )}
            </Modal>

            <Modal
                open={!!rejectModal}
                onClose={() => { setRejectModal(null); setReason(''); }}
                title="Reject Announcement"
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
                            <div className="font-semibold">{rejectModal.title}</div>
                            <div className="text-xs text-gray-500 mt-1">{rejectModal.team?.name}</div>
                        </div>
                    )}
                    <div>
                        <label className="text-xs text-gray-500 block mb-1">Reason</label>
                        <textarea
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            rows={3}
                            className="w-full border rounded-lg px-3 py-2 text-sm"
                            placeholder="Explain why this announcement is rejected..."
                        />
                    </div>
                </div>
            </Modal>
        </div>
    );
}