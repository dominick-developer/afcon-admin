'use client';
import { useEffect, useState, useCallback } from 'react';
import { newsAdminApi } from '@/lib/api';
import { Modal } from '@/components/ui/Modal';

export default function NewsPage() {
    const [articles, setArticles] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [filter, setFilter] = useState('pending');
    const [viewModal, setViewModal] = useState<any | null>(null);
    const [rejectModal, setRejectModal] = useState<any | null>(null);
    const [rejectReason, setRejectReason] = useState('');
    const [createModal, setCreateModal] = useState(false);
    const [form, setForm] = useState({ title: '', summary: '', body: '', coverUrl: '', category: 'football', attribution: 'MAVO Editorial' });

    const load = useCallback(async () => {
        try {
            setLoading(true); setError(null);
            setArticles(await newsAdminApi.articles(filter === 'all' ? undefined : filter));
        } catch (e: any) { setError(e.message); }
        finally { setLoading(false); }
    }, [filter]);

    useEffect(() => { load(); }, [load]);

    async function approve(id: string) {
        try { await newsAdminApi.approveArticle(id); setViewModal(null); load(); }
        catch (e: any) { alert(e.message); }
    }

    async function reject() {
        if (!rejectModal) return;
        try { await newsAdminApi.rejectArticle(rejectModal.id, rejectReason); setRejectModal(null); setRejectReason(''); load(); }
        catch (e: any) { alert(e.message); }
    }

    async function create() {
        try { await newsAdminApi.createArticle(form); setCreateModal(false); setForm({ title: '', summary: '', body: '', coverUrl: '', category: 'football', attribution: 'MAVO Editorial' }); load(); }
        catch (e: any) { alert(e.message); }
    }

    function statusBadge(s: string) {
        const colors: Record<string, string> = {
            published: 'bg-green-100 text-green-700',
            pending: 'bg-yellow-100 text-yellow-700',
            rejected: 'bg-red-100 text-red-700',
            approved: 'bg-blue-100 text-blue-700',
        };
        return <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${colors[s] ?? 'bg-gray-100'}`}>{s}</span>;
    }

    return (
        <div className="min-h-full space-y-6 rounded-[28px] bg-gradient-to-br from-slate-50 via-white to-orange-50/60 p-4 sm:p-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">News</h1>
                <button onClick={() => setCreateModal(true)} className="rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-5 py-3 text-base font-bold text-white shadow-lg shadow-orange-500/20 transition hover:-translate-y-0.5 hover:shadow-xl">+ Editorial Article</button>
            </div>
            <div>
                <select value={filter} onChange={(e) => setFilter(e.target.value)} className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-base shadow-sm outline-none transition focus:border-orange-400 focus:ring-4 focus:ring-orange-100">
                    <option value="pending">Pending review</option>
                    <option value="published">Published</option>
                    <option value="rejected">Rejected</option>
                    <option value="all">All</option>
                </select>
            </div>

            {loading ? <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-base font-medium text-slate-500 shadow-sm">Inapakia...</div>
                : error ? <div className="bg-red-50 text-red-700 p-4 rounded-lg text-sm">{error}</div>
                    : articles.length === 0 ? <div className="text-gray-500 p-4 text-center">Hakuna articles.</div>
                        : (
                            <div className="overflow-x-auto rounded-2xl border border-slate-200/80 bg-white shadow-[0_16px_45px_rgba(15,23,42,0.07)]">
                                <table className="w-full min-w-[760px] text-sm">
                                    <thead className="border-b border-slate-200 bg-slate-50/90 text-slate-600">
                                        <tr>
                                            <th className="text-left p-3 font-semibold">Title</th>
                                            <th className="text-left p-3 font-semibold">Partner</th>
                                            <th className="text-left p-3 font-semibold">Category</th>
                                            <th className="text-left p-3 font-semibold">Status</th>
                                            <th className="text-right p-3 font-semibold">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {articles.map((a: any) => (
                                            <tr key={a.id} className="border-b border-slate-100 transition-colors hover:bg-orange-50/40 last:border-0">
                                                <td className="p-3 font-medium max-w-md truncate">{a.title}</td>
                                                <td className="p-3 text-gray-500 text-xs">{a.partner?.name ?? a.attribution}</td>
                                                <td className="p-3 text-xs">{a.category ?? '—'}</td>
                                                <td className="p-3">{statusBadge(a.status)}</td>
                                                <td className="p-3 text-right space-x-2 text-xs">
                                                    <button onClick={() => setViewModal(a)} className="text-blue-600 hover:underline font-semibold">View</button>
                                                    {a.status === 'pending' && (
                                                        <>
                                                            <button onClick={() => approve(a.id)} className="text-green-600 hover:underline font-semibold">Approve</button>
                                                            <button onClick={() => { setRejectModal(a); setRejectReason(''); }} className="text-red-600 hover:underline font-semibold">Reject</button>
                                                        </>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}

            <Modal open={!!viewModal} onClose={() => setViewModal(null)} title="Article" footer={
                viewModal?.status === 'pending' ? (
                    <>
                        <button onClick={() => setViewModal(null)} className="px-4 py-2 text-sm border rounded-lg">Close</button>
                        <button onClick={() => approve(viewModal.id)} className="px-4 py-2 text-sm bg-green-600 text-white rounded-lg font-semibold">Approve</button>
                    </>
                ) : <button onClick={() => setViewModal(null)} className="px-4 py-2 text-sm border rounded-lg">Close</button>
            }>
                {viewModal && (
                    <div className="space-y-3">
                        <h3 className="font-bold text-lg">{viewModal.title}</h3>
                        <div className="text-xs text-gray-500">By {viewModal.partner?.name ?? viewModal.attribution}</div>
                        {viewModal.summary && <p className="text-sm italic border-l-4 border-brand-primary pl-3">{viewModal.summary}</p>}
                        <div className="text-sm whitespace-pre-wrap">{viewModal.body}</div>
                    </div>
                )}
            </Modal>

            <Modal open={!!rejectModal} onClose={() => { setRejectModal(null); setRejectReason(''); }} title="Reject Article"
                footer={<>
                    <button onClick={() => { setRejectModal(null); setRejectReason(''); }} className="px-4 py-2 text-sm border rounded-lg">Cancel</button>
                    <button onClick={reject} className="px-4 py-2 text-sm bg-red-600 text-white rounded-lg font-semibold">Reject</button>
                </>}
            >
                <label className="text-xs text-gray-500 block mb-1">Reason</label>
                <textarea value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} rows={3} className="w-full border rounded-lg px-3 py-2 text-sm" />
            </Modal>

            <Modal open={createModal} onClose={() => setCreateModal(false)} title="Editorial Article"
                footer={<>
                    <button onClick={() => setCreateModal(false)} className="px-4 py-2 text-sm border rounded-lg">Cancel</button>
                    <button onClick={create} className="px-4 py-2 text-sm bg-brand-primary text-white rounded-lg font-semibold">Publish</button>
                </>}
            >
                <div className="space-y-3">
                    <div><label className="text-xs text-gray-500 block mb-1">Title</label><input type="text" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
                    <div><label className="text-xs text-gray-500 block mb-1">Summary</label><input type="text" value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
                    <div><label className="text-xs text-gray-500 block mb-1">Body</label><textarea rows={6} value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
                    <div><label className="text-xs text-gray-500 block mb-1">Cover URL</label><input type="text" value={form.coverUrl} onChange={(e) => setForm({ ...form, coverUrl: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
                    <div>
                        <label className="text-xs text-gray-500 block mb-1">Category</label>
                        <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm">
                            <option value="football">Football</option>
                            <option value="community">Community</option>
                            <option value="business">Business</option>
                            <option value="event">Event</option>
                            <option value="general">General</option>
                        </select>
                    </div>
                </div>
            </Modal>
        </div>
    );
}