'use client';
import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { partnerNewsApi } from '@/lib/api';
import { Modal } from '@/components/ui/Modal';

export default function MyArticlesPage() {
    const [articles, setArticles] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [viewModal, setViewModal] = useState<any | null>(null);

    const load = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);
            setArticles(await partnerNewsApi.myArticles());
        } catch (e: any) { setError(e.message); }
        finally { setLoading(false); }
    }, []);

    useEffect(() => { load(); }, [load]);

    function statusBadge(s: string) {
        const colors: Record<string, string> = {
            published: 'bg-green-100 text-green-700',
            pending: 'bg-yellow-100 text-yellow-700',
            rejected: 'bg-red-100 text-red-700',
        };
        return (
            <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${colors[s] ?? 'bg-gray-100'}`}>
                {s}
            </span>
        );
    }

    return (
        <div className="min-h-full space-y-6 rounded-[28px] bg-gradient-to-br from-slate-50 via-white to-orange-50/60 p-4 sm:p-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">My Articles</h1>
                    <p className="mt-2 max-w-2xl text-base leading-7 text-slate-500">
                        Articles you have submitted. Pending ones require admin review.
                    </p>
                </div>
                <Link
                    href="/partner/submit"
                    className="rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-5 py-3 text-base font-bold text-white shadow-lg shadow-orange-500/20 transition hover:-translate-y-0.5 hover:shadow-xl"
                >
                    + Submit Article
                </Link>
            </div>

            {loading ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-base font-medium text-slate-500 shadow-sm">Inapakia...</div>
            ) : error ? (
                <div className="bg-red-50 text-red-700 p-4 rounded-lg text-sm">{error}</div>
            ) : articles.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                    <div className="text-4xl mb-2">📝</div>
                    <div>You haven't submitted any articles yet.</div>
                    <Link
                        href="/partner/submit"
                        className="inline-block mt-4 text-brand-primary hover:underline text-sm font-semibold"
                    >
                        Submit your first article →
                    </Link>
                </div>
            ) : (
                <div className="overflow-x-auto rounded-2xl border border-slate-200/80 bg-white shadow-[0_16px_45px_rgba(15,23,42,0.07)]">
                    <table className="w-full min-w-[760px] text-sm">
                        <thead className="border-b border-slate-200 bg-slate-50/90 text-slate-600">
                            <tr>
                                <th className="text-left p-3 font-semibold">Title</th>
                                <th className="text-left p-3 font-semibold">Category</th>
                                <th className="text-left p-3 font-semibold">Status</th>
                                <th className="text-left p-3 font-semibold">Submitted</th>
                                <th className="text-right p-3 font-semibold">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {articles.map((a: any) => (
                                <tr key={a.id} className="border-b border-slate-100 transition-colors hover:bg-orange-50/40 last:border-0">
                                    <td className="p-3 font-medium max-w-xs truncate">{a.title}</td>
                                    <td className="p-3 text-gray-500 text-xs">{a.category ?? '—'}</td>
                                    <td className="p-3">{statusBadge(a.status)}</td>
                                    <td className="p-3 text-gray-500 text-xs">
                                        {new Date(a.createdAt).toLocaleString()}
                                    </td>
                                    <td className="p-3 text-right">
                                        <button
                                            onClick={() => setViewModal(a)}
                                            className="text-blue-600 hover:underline text-xs font-semibold"
                                        >
                                            View
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            <Modal
                open={!!viewModal}
                onClose={() => setViewModal(null)}
                title="Article Details"
                footer={
                    <button
                        onClick={() => setViewModal(null)}
                        className="px-4 py-2 text-sm border rounded-lg"
                    >Close</button>
                }
            >
                {viewModal && (
                    <div className="space-y-3">
                        <div className="flex items-center gap-2">
                            {statusBadge(viewModal.status)}
                            {viewModal.category && (
                                <span className="text-xs text-gray-500">{viewModal.category}</span>
                            )}
                        </div>
                        <h3 className="font-bold text-lg">{viewModal.title}</h3>
                        {viewModal.summary && (
                            <p className="text-sm italic text-gray-600 border-l-4 border-brand-primary pl-3">
                                {viewModal.summary}
                            </p>
                        )}
                        {viewModal.coverUrl && (
                            <img
                                src={viewModal.coverUrl}
                                alt=""
                                className="w-full rounded-lg max-h-64 object-cover"
                            />
                        )}
                        <div className="text-sm whitespace-pre-wrap">{viewModal.body}</div>
                        {viewModal.status === 'rejected' && viewModal.rejectionReason && (
                            <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded text-sm">
                                <strong>Rejected:</strong> {viewModal.rejectionReason}
                            </div>
                        )}
                        {viewModal.status === 'published' && (
                            <div className="bg-green-50 border border-green-200 text-green-700 p-3 rounded text-xs">
                                ✅ Published on{' '}
                                {viewModal.publishedAt
                                    ? new Date(viewModal.publishedAt).toLocaleString()
                                    : '—'}
                            </div>
                        )}
                    </div>
                )}
            </Modal>
        </div>
    );
}