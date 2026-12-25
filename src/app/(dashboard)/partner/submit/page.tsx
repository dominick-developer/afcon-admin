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
        <div className="max-w-3xl mx-auto space-y-4">
            <div>
                <h1 className="text-2xl font-bold">Submit Article</h1>
                <p className="text-gray-500 text-sm">
                    Submit a news article. MAVO admin will review before publishing.
                </p>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
                <div>
                    <label className="text-xs font-semibold text-gray-600 block mb-1">
                        Title *
                    </label>
                    <input
                        type="text"
                        value={form.title}
                        onChange={(e) => setForm({ ...form, title: e.target.value })}
                        placeholder="Headline ya habari..."
                        className="w-full border rounded-lg px-3 py-2 text-sm"
                    />
                </div>

                <div>
                    <label className="text-xs font-semibold text-gray-600 block mb-1">
                        Summary (optional)
                    </label>
                    <textarea
                        value={form.summary}
                        onChange={(e) => setForm({ ...form, summary: e.target.value })}
                        rows={2}
                        placeholder="Muhtasari mfupi (1-2 sentences)..."
                        className="w-full border rounded-lg px-3 py-2 text-sm"
                    />
                </div>

                <div>
                    <label className="text-xs font-semibold text-gray-600 block mb-1">
                        Body *
                    </label>
                    <textarea
                        value={form.body}
                        onChange={(e) => setForm({ ...form, body: e.target.value })}
                        rows={10}
                        placeholder="Andika habari kamili hapa..."
                        className="w-full border rounded-lg px-3 py-2 text-sm"
                    />
                </div>

                <div className="grid grid-cols-2 gap-3">
                    <div>
                        <label className="text-xs font-semibold text-gray-600 block mb-1">
                            Category
                        </label>
                        <select
                            value={form.category}
                            onChange={(e) => setForm({ ...form, category: e.target.value })}
                            className="w-full border rounded-lg px-3 py-2 text-sm"
                        >
                            <option value="football">Football</option>
                            <option value="community">Community</option>
                            <option value="business">Business</option>
                            <option value="event">Event</option>
                            <option value="general">General</option>
                        </select>
                    </div>
                    <div>
                        <label className="text-xs font-semibold text-gray-600 block mb-1">
                            Tags (comma-separated)
                        </label>
                        <input
                            type="text"
                            value={form.tags}
                            onChange={(e) => setForm({ ...form, tags: e.target.value })}
                            placeholder="football, afcon, tanzania"
                            className="w-full border rounded-lg px-3 py-2 text-sm"
                        />
                    </div>
                </div>

                <div>
                    <label className="text-xs font-semibold text-gray-600 block mb-1">
                        Cover Image URL (optional)
                    </label>
                    <input
                        type="url"
                        value={form.coverUrl}
                        onChange={(e) => setForm({ ...form, coverUrl: e.target.value })}
                        placeholder="https://..."
                        className="w-full border rounded-lg px-3 py-2 text-sm"
                    />
                </div>

                <div>
                    <label className="text-xs font-semibold text-gray-600 block mb-1">
                        Original Source URL (optional)
                    </label>
                    <input
                        type="url"
                        value={form.sourceUrl}
                        onChange={(e) => setForm({ ...form, sourceUrl: e.target.value })}
                        placeholder="https://your-publication.com/article..."
                        className="w-full border rounded-lg px-3 py-2 text-sm"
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
                        className="px-6 py-2 bg-brand-primary text-white rounded-lg text-sm font-semibold disabled:opacity-50"
                    >
                        {loading ? 'Inatuma...' : 'Submit for Review'}
                    </button>
                </div>
            </div>
        </div>
    );
}