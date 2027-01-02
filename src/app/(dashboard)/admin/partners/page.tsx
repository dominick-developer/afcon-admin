'use client';
import { useEffect, useState, useCallback } from 'react';
import { partnersAdminApi, adminUsersSearch } from '@/lib/api';
import { Modal } from '@/components/ui/Modal';

export default function PartnersPage() {
    const [partners, setPartners] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [modal, setModal] = useState<{ open: boolean; partner: any | null }>({
        open: false, partner: null,
    });
    const [form, setForm] = useState({
        name: '', logoUrl: '', websiteUrl: '', contactEmail: '', status: 'active',
    });

    // Assign user
    const [emailInput, setEmailInput] = useState('');
    const [assigning, setAssigning] = useState(false);
    const [assignError, setAssignError] = useState<string | null>(null);

    const load = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);
            setPartners(await partnersAdminApi.list());
        } catch (e: any) { setError(e.message); }
        finally { setLoading(false); }
    }, []);

    useEffect(() => { load(); }, [load]);

    function openEdit(p: any) {
        if (p) {
            setForm({
                name: p.name,
                logoUrl: p.logoUrl ?? '',
                websiteUrl: p.websiteUrl ?? '',
                contactEmail: p.contactEmail ?? '',
                status: p.status,
            });
            setModal({ open: true, partner: p });
        } else {
            setForm({ name: '', logoUrl: '', websiteUrl: '', contactEmail: '', status: 'active' });
            setModal({ open: true, partner: null });
        }
        setEmailInput('');
        setAssignError(null);
    }

    async function save() {
        try {
            if (modal.partner) {
                await partnersAdminApi.update(modal.partner.id, form);
            } else {
                await partnersAdminApi.create(form);
            }
            setModal({ open: false, partner: null });
            load();
        } catch (e: any) { alert(e.message); }
    }

    async function assignUser() {
        if (!modal.partner || !emailInput.trim()) return;
        setAssigning(true);
        setAssignError(null);
        try {
            // Find user by email
            const userRes = await adminUsersSearch.search(emailInput.trim());
            const users = (userRes as any)?.items ?? (Array.isArray(userRes) ? userRes : []);
            const target = users.find(
                (u: any) =>
                    (u.email ?? '').toLowerCase() === emailInput.trim().toLowerCase(),
            );
            if (!target) {
                setAssignError(`User with email ${emailInput.trim()} not found`);
                setAssigning(false);
                return;
            }
            await partnersAdminApi.attachUser(modal.partner.id, target.id);
            setEmailInput('');
            // Reload partner to get fresh users list
            const refreshed = await partnersAdminApi.get(modal.partner.id);
            setModal({ open: true, partner: refreshed });
            load();
        } catch (e: any) {
            setAssignError(e.message);
        } finally {
            setAssigning(false);
        }
    }

    async function detachUser(userId: string) {
        if (!modal.partner) return;
        if (!confirm('Remove this user from partner?')) return;
        try {
            await partnersAdminApi.detachUser(userId);
            const refreshed = await partnersAdminApi.get(modal.partner.id);
            setModal({ open: true, partner: refreshed });
            load();
        } catch (e: any) { alert(e.message); }
    }

    function statusBadge(s: string) {
        const colors: Record<string, string> = {
            active: 'bg-green-100 text-green-700',
            pending: 'bg-yellow-100 text-yellow-700',
            suspended: 'bg-red-100 text-red-700',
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
                    <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">Media Partners</h1>
                    <p className="mt-2 max-w-2xl text-base leading-7 text-slate-500">
                        Manage media partners and assign users to submit articles.
                    </p>
                </div>
                <button
                    onClick={() => openEdit(null)}
                    className="rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-5 py-3 text-base font-bold text-white shadow-lg shadow-orange-500/20 transition hover:-translate-y-0.5 hover:shadow-xl"
                >
                    + New Partner
                </button>
            </div>

            {loading ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-base font-medium text-slate-500 shadow-sm">Inapakia...</div>
            ) : error ? (
                <div className="bg-red-50 text-red-700 p-4 rounded-lg text-sm">{error}</div>
            ) : partners.length === 0 ? (
                <div className="text-gray-500 p-4 text-center">Hakuna partners.</div>
            ) : (
                <div className="overflow-x-auto rounded-2xl border border-slate-200/80 bg-white shadow-[0_16px_45px_rgba(15,23,42,0.07)]">
                    <table className="w-full min-w-[760px] text-sm">
                        <thead className="border-b border-slate-200 bg-slate-50/90 text-slate-600">
                            <tr>
                                <th className="text-left p-3 font-semibold">Name</th>
                                <th className="text-left p-3 font-semibold">Slug</th>
                                <th className="text-left p-3 font-semibold">Status</th>
                                <th className="text-left p-3 font-semibold">Articles</th>
                                <th className="text-left p-3 font-semibold">Users</th>
                                <th className="text-right p-3 font-semibold">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {partners.map((p: any) => (
                                <tr key={p.id} className="border-b border-slate-100 transition-colors hover:bg-orange-50/40 last:border-0">
                                    <td className="p-3 font-medium">{p.name}</td>
                                    <td className="p-3 text-gray-500 text-xs">{p.slug}</td>
                                    <td className="p-3">{statusBadge(p.status)}</td>
                                    <td className="p-3 text-gray-500">{p._count?.articles ?? 0}</td>
                                    <td className="p-3 text-gray-500">{p._count?.users ?? 0}</td>
                                    <td className="p-3 text-right">
                                        <button
                                            onClick={() => openEdit(p)}
                                            className="text-blue-600 hover:underline text-xs font-semibold"
                                        >
                                            Edit
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            <Modal
                open={modal.open}
                onClose={() => setModal({ open: false, partner: null })}
                title={modal.partner ? `Edit Partner: ${modal.partner.name}` : 'New Partner'}
                footer={
                    <>
                        <button
                            onClick={() => setModal({ open: false, partner: null })}
                            className="px-4 py-2 text-sm border rounded-lg"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={save}
                            className="px-4 py-2 text-sm bg-brand-primary text-white rounded-lg font-semibold"
                        >
                            Save
                        </button>
                    </>
                }
            >
                <div className="min-h-full space-y-6 rounded-[28px] bg-gradient-to-br from-slate-50 via-white to-orange-50/60 p-4 sm:p-6">
                    {/* ── Partner fields ── */}
                    <div className="space-y-3">
                        <div>
                            <label className="text-xs text-gray-500 block mb-1">Name</label>
                            <input
                                type="text"
                                value={form.name}
                                onChange={(e) => setForm({ ...form, name: e.target.value })}
                                className="w-full border rounded-lg px-3 py-2 text-sm"
                            />
                        </div>
                        <div>
                            <label className="text-xs text-gray-500 block mb-1">Logo URL</label>
                            <input
                                type="text"
                                value={form.logoUrl}
                                onChange={(e) => setForm({ ...form, logoUrl: e.target.value })}
                                className="w-full border rounded-lg px-3 py-2 text-sm"
                            />
                        </div>
                        <div>
                            <label className="text-xs text-gray-500 block mb-1">Website URL</label>
                            <input
                                type="text"
                                value={form.websiteUrl}
                                onChange={(e) => setForm({ ...form, websiteUrl: e.target.value })}
                                className="w-full border rounded-lg px-3 py-2 text-sm"
                            />
                        </div>
                        <div>
                            <label className="text-xs text-gray-500 block mb-1">Contact Email</label>
                            <input
                                type="email"
                                value={form.contactEmail}
                                onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
                                className="w-full border rounded-lg px-3 py-2 text-sm"
                            />
                        </div>
                        <div>
                            <label className="text-xs text-gray-500 block mb-1">Status</label>
                            <select
                                value={form.status}
                                onChange={(e) => setForm({ ...form, status: e.target.value })}
                                className="w-full border rounded-lg px-3 py-2 text-sm"
                            >
                                <option value="active">Active</option>
                                <option value="pending">Pending</option>
                                <option value="suspended">Suspended</option>
                            </select>
                        </div>
                    </div>

                    {/* ── Users section (only for existing partner) ── */}
                    {modal.partner && (
                        <>
                            <hr />
                            <div>
                                <h4 className="text-sm font-bold mb-2">Assigned Users</h4>
                                {modal.partner.users && modal.partner.users.length > 0 ? (
                                    <div className="space-y-1">
                                        {modal.partner.users.map((u: any) => (
                                            <div
                                                key={u.id}
                                                className="flex items-center justify-between bg-gray-50 rounded-lg px-3 py-2"
                                            >
                                                <div className="text-sm">
                                                    <div className="font-medium">
                                                        {u.profile?.fullName ?? u.email ?? u.phone}
                                                    </div>
                                                    <div className="text-xs text-gray-500">
                                                        {u.email ?? u.phone}
                                                    </div>
                                                </div>
                                                <button
                                                    onClick={() => detachUser(u.id)}
                                                    className="text-red-600 hover:underline text-xs font-semibold"
                                                >
                                                    Remove
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-xs text-gray-500 italic">
                                        No users assigned yet.
                                    </div>
                                )}

                                <div className="mt-3">
                                    <label className="text-xs text-gray-500 block mb-1">
                                        Assign user by email
                                    </label>
                                    <div className="flex gap-2">
                                        <input
                                            type="email"
                                            value={emailInput}
                                            onChange={(e) => setEmailInput(e.target.value)}
                                            placeholder="user@example.com"
                                            className="flex-1 border rounded-lg px-3 py-2 text-sm"
                                        />
                                        <button
                                            onClick={assignUser}
                                            disabled={assigning || !emailInput.trim()}
                                            className="px-4 py-2 bg-brand-primary text-white rounded-lg text-sm font-semibold disabled:opacity-50"
                                        >
                                            {assigning ? 'Assigning...' : 'Assign'}
                                        </button>
                                    </div>
                                    {assignError && (
                                        <div className="text-xs text-red-600 mt-2">{assignError}</div>
                                    )}
                                    <p className="text-xs text-gray-400 mt-2">
                                        User must have the <code>media_partner_editor</code> role
                                        to submit articles.
                                    </p>
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </Modal>
        </div>
    );
}