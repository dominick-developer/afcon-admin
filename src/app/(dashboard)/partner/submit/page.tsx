'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { partnerNewsApi } from '@/lib/api';

export default function SubmitArticlePage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);

    const [form, setForm] = useState({
        title: '',
        summary: '',
        body: '',
        coverUrl: '',
        category: 'football',
        sourceUrl: '',
        tags: '',
    });

    async function submit() {
        if (form.title.trim().length < 5) {
            setError('Title must be at least 5 characters');
            return;
        }
        if (form.body.trim().length < 20) {
            setError('Body must be at least 20 characters');
            return;
        }
        setLoading(true);
        setError(null);
        try {
            await partnerNewsApi.submit({
                title: form.title.trim(),
                summary: form.summary.trim() || undefined,
                body: form.body.trim(),
                coverUrl: form.coverUrl.trim() || undefined,
                category: form.category,
                sourceUrl: form.sourceUrl.trim() || undefined,
                tags: form.tags
                    .split(',')
                    .map((t) => t.trim())
                    .filter(Boolean),
            });
            setSuccess(true);
        } catch (e: any) {
            setError(e.message);
        } finally {
            setLoading(false);
        }
    }

    if (success) {
        return (
            <div className="max-w-2xl mx-auto">
                <div className="bg-green-50 border border-green-200 rounded-xl p-8 text-center">
                    <div className="text-5xl mb-3">✅</div>
                    <h2 className="text-xl font-bold text-green-800 mb-2">Article Submitted</h2>
                    <p className="text-sm text-green-700 mb-4">
                        Your article is now pending admin review. You will see it in "My Articles"
                        with status <strong>pending</strong>.
                    </p>
                    <div className="flex gap-2 justify-center">
                        <Link
                            href="/partner/my-articles"
                            className="px-4 py-2 bg-brand-primary text-white rounded-lg text-sm font-semibold"
                        >
                            View My Articles
                        </Link>
                        <button
                            onClick={() => {
                                setSuccess(false);
                                setForm({
                                    title: '', summary: '', body: '', coverUrl: '',
                                    category: 'football', sourceUrl: '', tags: '',
                                });
                            }}
                            className="px-4 py-2 border rounded-lg text-sm"
                        >
                            Submit Another
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-4xl space-y-6 rounded-[28px] bg-gradient-to-br from-slate-50 via-white to-orange-50/70 p-4 sm:p-7">
            <div>
                <div className="mb-5 flex items-center gap-4 rounded-3xl bg-gradient-to-r from-slate-950 via-slate-800 to-orange-600 p-6 text-white shadow-xl"><div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/15 text-3xl">✍️</div><div><h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Submit an Article</h1><p className="mt-1 text-sm leading-6 text-white/75">Share your newsroom story with the MAVO Africa community.</p></div></div>
                <p className="mb-5 text-base leading-7 text-slate-500">
                    Submit a news article. MAVO admin will review before publishing.
                </p>
            </div>

            <div className="space-y-5 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-[0_18px_55px_rgba(15,23,42,0.08)] sm:p-8">
                <div>
                    <label className="mb-2 block text-sm font-bold text-slate-700">
                        Title *
                    </label>
                    <input
                        type="text"
                        value={form.title}
                        onChange={(e) => setForm({ ...form, title: e.target.value })}
                        placeholder="Headline ya habari..."
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-base outline-none transition placeholder:text-slate-400 focus:border-orange-400 focus:bg-white focus:ring-4 focus:ring-orange-100"
                    />
                </div>

                <div>
                    <label className="mb-2 block text-sm font-bold text-slate-700">
                        Summary (optional)
                    </label>
                    <textarea
                        value={form.summary}
                        onChange={(e) => setForm({ ...form, summary: e.target.value })}
                        rows={2}
                        placeholder="Muhtasari mfupi (1-2 sentences)..."
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-base outline-none transition placeholder:text-slate-400 focus:border-orange-400 focus:bg-white focus:ring-4 focus:ring-orange-100"
                    />
                </div>

                <div>
                    <label className="mb-2 block text-sm font-bold text-slate-700">
                        Body *
                    </label>
                    <textarea
                        value={form.body}
                        onChange={(e) => setForm({ ...form, body: e.target.value })}
                        rows={10}
                        placeholder="Andika habari kamili hapa..."
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-base outline-none transition placeholder:text-slate-400 focus:border-orange-400 focus:bg-white focus:ring-4 focus:ring-orange-100"
                    />
                </div>

                <div className="grid grid-cols-2 gap-3">
                    <div>
                        <label className="mb-2 block text-sm font-bold text-slate-700">
                            Category
                        </label>
                        <select
                            value={form.category}
                            onChange={(e) => setForm({ ...form, category: e.target.value })}
                            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-base outline-none transition placeholder:text-slate-400 focus:border-orange-400 focus:bg-white focus:ring-4 focus:ring-orange-100"
                        >
                            <option value="football">Football</option>
                            <option value="community">Community</option>
                            <option value="business">Business</option>
                            <option value="event">Event</option>
                            <option value="general">General</option>
                        </select>
                    </div>
                    <div>
                        <label className="mb-2 block text-sm font-bold text-slate-700">
                            Tags (comma-separated)
                        </label>
                        <input
                            type="text"
                            value={form.tags}
                            onChange={(e) => setForm({ ...form, tags: e.target.value })}
                            placeholder="football, afcon, tanzania"
                            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-base outline-none transition placeholder:text-slate-400 focus:border-orange-400 focus:bg-white focus:ring-4 focus:ring-orange-100"
                        />
                    </div>
                </div>

                <div>
                    <label className="mb-2 block text-sm font-bold text-slate-700">
                        Cover Image URL (optional)
                    </label>
                    <input
                        type="url"
                        value={form.coverUrl}
                        onChange={(e) => setForm({ ...form, coverUrl: e.target.value })}
                        placeholder="https://..."
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-base outline-none transition placeholder:text-slate-400 focus:border-orange-400 focus:bg-white focus:ring-4 focus:ring-orange-100"
                    />
                </div>

                <div>
                    <label className="mb-2 block text-sm font-bold text-slate-700">
                        Original Source URL (optional)
                    </label>
                    <input
                        type="url"
                        value={form.sourceUrl}
                        onChange={(e) => setForm({ ...form, sourceUrl: e.target.value })}
                        placeholder="https://your-publication.com/article..."
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-base outline-none transition placeholder:text-slate-400 focus:border-orange-400 focus:bg-white focus:ring-4 focus:ring-orange-100"
                    />
                    <p className="text-xs text-gray-400 mt-1">
                        Link to your original article — we attribute and link back.
                    </p>
                </div>

                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded text-sm">
                        {error}
                    </div>
                )}

                <div className="flex gap-2 pt-2">
                    <Link
                        href="/partner/my-articles"
                        className="px-4 py-2 border rounded-lg text-sm"
                    >
                        Cancel
                    </Link>
                    <button
                        onClick={submit}
                        disabled={loading}
                        className="rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-6 py-3 text-base font-extrabold text-white shadow-lg shadow-orange-500/20 transition hover:-translate-y-0.5 disabled:opacity-50"
                    >
                        {loading ? 'Inatuma...' : 'Submit for Review'}
                    </button>
                </div>
            </div>
        </div>
    );
}