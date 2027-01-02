'use client';
import { useEffect, useState, useCallback } from 'react';
import { footballAdminApi } from '@/lib/api';
import { Modal } from '@/components/ui/Modal';

export default function DataSourcesPage() {
    const [sources, setSources] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [modal, setModal] = useState<{ open: boolean; source: any | null }>({ open: false, source: null });
    const [form, setForm] = useState({ name: '', sourceType: 'official_league', url: '', reliabilityNotes: '' });

    const load = useCallback(async () => {
        try {
            setLoading(true); setError(null);
            setSources(await footballAdminApi.dataSources());
        } catch (e: any) { setError(e.message); }
        finally { setLoading(false); }
    }, []);

    useEffect(() => { load(); }, [load]);

    function openEdit(s: any) {
        if (s) {
            setForm({ name: s.name, sourceType: s.sourceType, url: s.url ?? '', reliabilityNotes: s.reliabilityNotes ?? '' });
            setModal({ open: true, source: s });
        } else {
            setForm({ name: '', sourceType: 'official_league', url: '', reliabilityNotes: '' });
            setModal({ open: true, source: null });
        }
    }

    async function save() {
        try {
            if (modal.source) {
                await footballAdminApi.updateDataSource(modal.source.id, form);
            } else {
                await footballAdminApi.createDataSource(form);
            }
            setModal({ open: false, source: null });
            load();
        } catch (e: any) { alert(e.message); }
    }

    return (
        <div className="space-y-7 rounded-3xl bg-gradient-to-br from-slate-50 via-white to-blue-50/70 p-4 md:p-7">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-slate-900">Data Sources</h1>
                <button onClick={() => openEdit(null)} className="rounded-xl bg-gradient-to-r from-blue-700 to-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-blue-200 transition hover:-translate-y-0.5 hover:shadow-xl">+ New Source</button>
            </div>

            {loading ? <div className="rounded-2xl bg-white p-6 font-semibold text-slate-500 shadow-sm">Inapakia...</div>
                : error ? <div className="bg-red-50 text-red-700 p-4 rounded-lg text-sm">{error}</div>
                    : (
                        <div className="overflow-x-auto rounded-2xl border border-slate-200/80 bg-white shadow-lg shadow-slate-200/50">
                            <table className="w-full text-sm">
                                <thead className="border-b border-slate-200 bg-slate-50/90">
                                    <tr>
                                        <th className="whitespace-nowrap px-4 py-4 text-left text-xs font-extrabold uppercase tracking-wider text-slate-500">Name</th>
                                        <th className="text-left p-3 font-semibold">Type</th>
                                        <th className="text-left p-3 font-semibold">URL</th>
                                        <th className="text-left p-3 font-semibold">Active</th>
                                        <th className="whitespace-nowrap px-4 py-4 text-right text-xs font-extrabold uppercase tracking-wider text-slate-500">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {sources.map((s: any) => (
                                        <tr key={s.id} className="border-b border-slate-100 transition hover:bg-blue-50/50 last:border-0">
                                            <td className="px-4 py-4 font-bold text-slate-800">{s.name}</td>
                                            <td className="px-4 py-4 text-xs text-slate-500">{s.sourceType}</td>
                                            <td className="max-w-xs truncate px-4 py-4 text-xs text-slate-500">{s.url ?? '—'}</td>
                                            <td className="px-4 py-4">{s.isActive ? '✅' : '—'}</td>
                                            <td className="whitespace-nowrap px-4 py-4 text-right">
                                                <button onClick={() => openEdit(s)} className="text-blue-600 hover:underline text-xs font-semibold">Edit</button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

            <Modal open={modal.open} onClose={() => setModal({ open: false, source: null })} title={modal.source ? 'Edit Source' : 'New Source'}
                footer={<>
                    <button onClick={() => setModal({ open: false, source: null })} className="px-4 py-2 text-sm border rounded-lg">Cancel</button>
                    <button onClick={save} className="px-4 py-2 text-sm bg-brand-primary text-white rounded-lg font-semibold">Save</button>
                </>}
            >
                <div className="space-y-3">
                    <div><label className="text-xs text-gray-500 block mb-1">Name</label><input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
                    <div>
                        <label className="text-xs text-gray-500 block mb-1">Type</label>
                        <select value={form.sourceType} onChange={(e) => setForm({ ...form, sourceType: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm">
                            <option value="official_league">Official league</option>
                            <option value="club">Club</option>
                            <option value="federation">Federation</option>
                            <option value="media">Media</option>
                            <option value="organizer">Organizer</option>
                            <option value="other">Other</option>
                        </select>
                    </div>
                    <div><label className="text-xs text-gray-500 block mb-1">URL (optional)</label><input type="text" value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
                    <div><label className="text-xs text-gray-500 block mb-1">Reliability Notes</label><textarea rows={3} value={form.reliabilityNotes} onChange={(e) => setForm({ ...form, reliabilityNotes: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
                </div>
            </Modal>
        </div>
    );
}