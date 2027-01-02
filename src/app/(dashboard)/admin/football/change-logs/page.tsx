'use client';
import { useEffect, useState, useCallback } from 'react';
import { footballAdminApi } from '@/lib/api';
import { Modal } from '@/components/ui/Modal';

export default function ChangeLogsPage() {
    const [logs, setLogs] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [filter, setFilter] = useState('PENDING');
    const [viewModal, setViewModal] = useState<any | null>(null);
    const [rejectModal, setRejectModal] = useState<any | null>(null);
    const [rejectReason, setRejectReason] = useState('');

    const load = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);
            const data = await footballAdminApi.changeLogs(filter === 'all' ? undefined : filter);
            setLogs(data);
        } catch (e: any) { setError(e.message); }
        finally { setLoading(false); }
    }, [filter]);

    useEffect(() => { load(); }, [load]);

    async function approve(id: string) {
        try {
            await footballAdminApi.approveChangeLog(id);
            setViewModal(null);
            load();
        } catch (e: any) { alert(e.message); }
    }

    async function reject() {
        if (!rejectModal) return;
        try {
            await footballAdminApi.rejectChangeLog(rejectModal.id, rejectReason);
            setRejectModal(null);
            setRejectReason('');
            load();
        } catch (e: any) { alert(e.message); }
    }

    function statusBadge(s: string) {
        const colors: Record<string, string> = {
            PENDING: 'bg-yellow-100 text-yellow-700',
            APPROVED: 'bg-green-100 text-green-700',
            REJECTED: 'bg-red-100 text-red-700',
        };
        return <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${colors[s] ?? 'bg-gray-100'}`}>{s}</span>;
    }

    return (
        <div className="space-y-7 rounded-3xl bg-gradient-to-br from-slate-50 via-white to-blue-50/70 p-4 md:p-7">
            <div>
                <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-slate-900">Change Logs</h1>
                <p className="mt-2 max-w-2xl text-sm md:text-base leading-6 text-slate-500">Approval queue (maker-checker). You cannot approve your own submission.</p>
            </div>

            <div>
                <select value={filter} onChange={(e) => setFilter(e.target.value)} className="min-w-44 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-100">
                    <option value="PENDING">Pending</option>
                    <option value="APPROVED">Approved</option>
                    <option value="REJECTED">Rejected</option>
                    <option value="all">All</option>
                </select>
            </div>

            {loading ? <div className="rounded-2xl bg-white p-6 font-semibold text-slate-500 shadow-sm">Inapakia...</div>
                : error ? <div className="bg-red-50 text-red-700 p-4 rounded-lg text-sm">{error}</div>
                    : logs.length === 0 ? <div className="rounded-2xl border border-dashed border-slate-300 bg-white/80 p-10 text-center font-semibold text-slate-500">Hakuna logs.</div>
                        : (
                            <div className="overflow-x-auto rounded-2xl border border-slate-200/80 bg-white shadow-lg shadow-slate-200/50">
                                <table className="w-full text-sm">
                                    <thead className="border-b border-slate-200 bg-slate-50/90">
                                        <tr>
                                            <th className="whitespace-nowrap px-4 py-4 text-left text-xs font-extrabold uppercase tracking-wider text-slate-500">Entity</th>
                                            <th className="text-left p-3 font-semibold">Change</th>
                                            <th className="text-left p-3 font-semibold">Status</th>
                                            <th className="text-left p-3 font-semibold">Submitted</th>
                                            <th className="whitespace-nowrap px-4 py-4 text-right text-xs font-extrabold uppercase tracking-wider text-slate-500">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {logs.map((l: any) => (
                                            <tr key={l.id} className="border-b border-slate-100 transition hover:bg-blue-50/50 last:border-0">
                                                <td className="px-4 py-4 font-bold text-slate-800">{l.entityType}</td>
                                                <td className="px-4 py-4 text-slate-500">{l.changeType}</td>
                                                <td className="px-4 py-4">{statusBadge(l.status)}</td>
                                                <td className="px-4 py-4 text-xs text-slate-500">{new Date(l.createdAt).toLocaleString()}</td>
                                                <td className="whitespace-nowrap px-4 py-4 text-right text-xs">
                                                    <button onClick={() => setViewModal(l)} className="text-blue-600 hover:underline font-semibold">View</button>
                                                    {l.status === 'PENDING' && (
                                                        <>
                                                            <button onClick={() => approve(l.id)} className="text-green-600 hover:underline font-semibold">Approve</button>
                                                            <button onClick={() => { setRejectModal(l); setRejectReason(''); }} className="text-red-600 hover:underline font-semibold">Reject</button>
                                                        </>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}

            <Modal open={!!viewModal} onClose={() => setViewModal(null)} title="Change Log Details"
                footer={viewModal?.status === 'PENDING' ? (
                    <>
                        <button onClick={() => setViewModal(null)} className="px-4 py-2 text-sm border rounded-lg">Close</button>
                        <button onClick={() => approve(viewModal.id)} className="px-4 py-2 text-sm bg-green-600 text-white rounded-lg font-semibold">Approve</button>
                    </>
                ) : (
                    <button onClick={() => setViewModal(null)} className="px-4 py-2 text-sm border rounded-lg">Close</button>
                )}
            >
                {viewModal && (
                    <div className="space-y-3 text-sm">
                        <div><span className="text-gray-500">Entity:</span> {viewModal.entityType} · {viewModal.changeType}</div>
                        <div><span className="text-gray-500">Status:</span> {viewModal.status}</div>
                        <div>
                            <div className="text-gray-500 mb-1">Old value:</div>
                            <pre className="bg-gray-50 rounded p-2 text-xs overflow-x-auto">{JSON.stringify(viewModal.oldValue, null, 2)}</pre>
                        </div>
                        <div>
                            <div className="text-gray-500 mb-1">New value:</div>
                            <pre className="bg-gray-50 rounded p-2 text-xs overflow-x-auto">{JSON.stringify(viewModal.newValue, null, 2)}</pre>
                        </div>
                    </div>
                )}
            </Modal>

            <Modal open={!!rejectModal} onClose={() => { setRejectModal(null); setRejectReason(''); }} title="Reject Change"
                footer={
                    <>
                        <button onClick={() => { setRejectModal(null); setRejectReason(''); }} className="px-4 py-2 text-sm border rounded-lg">Cancel</button>
                        <button onClick={reject} className="px-4 py-2 text-sm bg-red-600 text-white rounded-lg font-semibold">Reject</button>
                    </>
                }
            >
                <label className="text-xs text-gray-500 block mb-1">Reason</label>
                <textarea value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} rows={3} className="w-full border rounded-lg px-3 py-2 text-sm" placeholder="Explain why..." />
            </Modal>
        </div>
    );
}