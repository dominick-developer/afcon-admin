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
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold">Data Sources</h1>
                <button onClick={() => openEdit(null)} className="bg-brand-primary text-white px-4 py-2 rounded-lg text-sm font-semibold">+ New Source</button>
            </div>

            {loading ? <div className="text-gray-500">Inapakia...</div>
                : error ? <div className="bg-red-50 text-red-700 p-4 rounded-lg text-sm">{error}</div>
                    : (
                        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                            <div className="max-w-full overflow-x-auto"><table className="min-w-[640px] w-full text-sm">
                                <thead className="bg-gray-50 border-b">
                                    <tr>
                                        <th className="text-left p-3 font-semibold">Name</th>
                                        <th className="text-left p-3 font-semibold">Type</th>
                                        <th className="text-left p-3 font-semibold">URL</th>
                                        <th className="text-left p-3 font-semibold">Active</th>
                                        <th className="text-right p-3 font-semibold">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {sources.map((s: any) => (
                                        <tr key={s.id} className="border-b last:border-0">
                                            <td className="p-3 font-medium">{s.name}</td>
                                            <td className="p-3 text-gray-500 text-xs">{s.sourceType}</td>
                                            <td className="p-3 text-gray-500 text-xs truncate max-w-xs">{s.url ?? '—'}</td>
                                            <td className="p-3">{s.isActive ? '✅' : '—'}</td>
                                            <td className="p-3 text-right">
                                                <button onClick={() => openEdit(s)} className="text-blue-600 hover:underline text-xs font-semibold">Edit</button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table></div>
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