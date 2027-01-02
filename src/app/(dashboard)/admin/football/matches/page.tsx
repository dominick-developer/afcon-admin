'use client';
import { useEffect, useState, useCallback } from 'react';
import { footballAdminApi } from '@/lib/api';
import { Modal } from '@/components/ui/Modal';

export default function MatchesPage() {
    const [matches, setMatches] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [filter, setFilter] = useState('all');

    const [createModal, setCreateModal] = useState(false);
    const [scoreModal, setScoreModal] = useState<{ open: boolean; match: any | null; home: number; away: number }>({ open: false, match: null, home: 0, away: 0 });
    const [statusModal, setStatusModal] = useState<{ open: boolean; match: any | null; status: string }>({ open: false, match: null, status: 'LIVE' });
    const [eventModal, setEventModal] = useState<{ open: boolean; match: any | null; eventType: string; minute: number; teamId: string; playerName: string }>({ open: false, match: null, eventType: 'GOAL', minute: 1, teamId: '', playerName: '' });

    const [form, setForm] = useState({
        tournamentId: '', homeTeamId: '', awayTeamId: '',
        kickoffAt: new Date().toISOString().slice(0, 16),
        round: '', venueId: '',
    });

    const load = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);
            const params: any = {};
            if (filter !== 'all') params.dataStatus = filter;
            const data = await footballAdminApi.matches(params);
            setMatches(data);
        } catch (e: any) {
            setError(e.message);
        } finally {
            setLoading(false);
        }
    }, [filter]);

    useEffect(() => { load(); }, [load]);

    async function createMatch() {
        try {
            const body: any = {
                tournamentId: form.tournamentId,
                homeTeamId: form.homeTeamId,
                awayTeamId: form.awayTeamId,
                kickoffAt: new Date(form.kickoffAt).toISOString(),
            };
            if (form.round) body.round = form.round;
            if (form.venueId) body.venueId = form.venueId;
            await footballAdminApi.createMatch(body);
            setCreateModal(false);
            load();
        } catch (e: any) { alert(e.message); }
    }

    async function submitScore() {
        if (!scoreModal.match) return;
        try {
            await footballAdminApi.submitScore(scoreModal.match.id, { homeScore: scoreModal.home, awayScore: scoreModal.away });
            setScoreModal({ open: false, match: null, home: 0, away: 0 });
            alert('Score change submitted for approval. Check Change Logs.');
        } catch (e: any) { alert(e.message); }
    }

    async function submitStatus() {
        if (!statusModal.match) return;
        try {
            await footballAdminApi.submitStatus(statusModal.match.id, { status: statusModal.status });
            setStatusModal({ open: false, match: null, status: 'LIVE' });
            alert('Status change submitted for approval.');
        } catch (e: any) { alert(e.message); }
    }

    async function submitEvent() {
        if (!eventModal.match) return;
        try {
            await footballAdminApi.submitEvent(eventModal.match.id, {
                eventType: eventModal.eventType,
                minute: eventModal.minute,
                teamId: eventModal.teamId,
                playerName: eventModal.playerName || undefined,
            });
            setEventModal({ open: false, match: null, eventType: 'GOAL', minute: 1, teamId: '', playerName: '' });
            alert('Event submitted for approval.');
        } catch (e: any) { alert(e.message); }
    }

    function dataStatusBadge(s: string) {
        const colors: Record<string, string> = {
            PUBLISHED: 'bg-green-100 text-green-700',
            PENDING_APPROVAL: 'bg-yellow-100 text-yellow-700',
            DRAFT: 'bg-gray-100 text-gray-700',
            REJECTED: 'bg-red-100 text-red-700',
        };
        return <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${colors[s] ?? 'bg-gray-100 text-gray-700'}`}>{s}</span>;
    }

    return (
        <div className="min-h-full space-y-6 rounded-[28px] bg-gradient-to-br from-slate-50 via-white to-orange-50/60 p-4 sm:p-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">Matches</h1>
                <button onClick={() => setCreateModal(true)} className="rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-5 py-3 text-base font-bold text-white shadow-lg shadow-orange-500/20 transition hover:-translate-y-0.5 hover:shadow-xl">+ New Match</button>
            </div>

            <div className="flex gap-2">
                <select value={filter} onChange={(e) => setFilter(e.target.value)} className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-base shadow-sm outline-none transition focus:border-orange-400 focus:ring-4 focus:ring-orange-100">
                    <option value="all">All matches</option>
                    <option value="PUBLISHED">Published</option>
                    <option value="PENDING_APPROVAL">Pending approval</option>
                    <option value="DRAFT">Draft</option>
                </select>
            </div>

            {loading ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-base font-medium text-slate-500 shadow-sm">Inapakia...</div>
            ) : error ? (
                <div className="bg-red-50 text-red-700 p-4 rounded-lg text-sm">{error}</div>
            ) : matches.length === 0 ? (
                <div className="text-gray-500 p-4 text-center">Hakuna mechi.</div>
            ) : (
                <div className="overflow-x-auto rounded-2xl border border-slate-200/80 bg-white shadow-[0_16px_45px_rgba(15,23,42,0.07)]">
                    <table className="w-full min-w-[760px] text-sm">
                        <thead className="border-b border-slate-200 bg-slate-50/90 text-slate-600">
                            <tr>
                                <th className="text-left p-3 font-semibold">Match</th>
                                <th className="text-left p-3 font-semibold">Kickoff</th>
                                <th className="text-left p-3 font-semibold">Status</th>
                                <th className="text-left p-3 font-semibold">Data</th>
                                <th className="text-left p-3 font-semibold">Score</th>
                                <th className="text-right p-3 font-semibold">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {matches.map((m: any) => (
                                <tr key={m.id} className="border-b border-slate-100 transition-colors hover:bg-orange-50/40 last:border-0">
                                    <td className="p-3 font-medium">
                                        {m.homeTeam?.name ?? '—'} vs {m.awayTeam?.name ?? '—'}
                                    </td>
                                    <td className="p-3 text-gray-500 text-xs">{new Date(m.kickoffAt).toLocaleString()}</td>
                                    <td className="p-3 text-xs">{m.status}</td>
                                    <td className="p-3">{dataStatusBadge(m.dataStatus)}</td>
                                    <td className="p-3 text-sm font-bold text-brand-primary">
                                        {m.score ? `${m.score.homeScore} - ${m.score.awayScore}` : '—'}
                                    </td>
                                    <td className="p-3 text-right space-x-2 text-xs">
                                        <button onClick={() => setScoreModal({ open: true, match: m, home: m.score?.homeScore ?? 0, away: m.score?.awayScore ?? 0 })} className="text-blue-600 hover:underline font-semibold">Score</button>
                                        <button onClick={() => setStatusModal({ open: true, match: m, status: m.status })} className="text-purple-600 hover:underline font-semibold">Status</button>
                                        <button onClick={() => setEventModal({ open: true, match: m, eventType: 'GOAL', minute: 1, teamId: m.homeTeamId ?? '', playerName: '' })} className="text-orange-600 hover:underline font-semibold">Event</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            <Modal open={createModal} onClose={() => setCreateModal(false)} title="New Match"
                footer={<>
                    <button onClick={() => setCreateModal(false)} className="px-4 py-2 text-sm border rounded-lg">Cancel</button>
                    <button onClick={createMatch} className="px-4 py-2 text-sm bg-brand-primary text-white rounded-lg font-semibold">Create (Pending Approval)</button>
                </>}
            >
                <div className="space-y-3">
                    <div><label className="text-xs text-gray-500 block mb-1">Tournament ID</label><input type="text" value={form.tournamentId} onChange={(e) => setForm({ ...form, tournamentId: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
                    <div><label className="text-xs text-gray-500 block mb-1">Home Team ID</label><input type="text" value={form.homeTeamId} onChange={(e) => setForm({ ...form, homeTeamId: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
                    <div><label className="text-xs text-gray-500 block mb-1">Away Team ID</label><input type="text" value={form.awayTeamId} onChange={(e) => setForm({ ...form, awayTeamId: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
                    <div><label className="text-xs text-gray-500 block mb-1">Kickoff</label><input type="datetime-local" value={form.kickoffAt} onChange={(e) => setForm({ ...form, kickoffAt: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
                    <div><label className="text-xs text-gray-500 block mb-1">Round (optional)</label><input type="text" value={form.round} onChange={(e) => setForm({ ...form, round: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
                </div>
            </Modal>

            <Modal open={scoreModal.open} onClose={() => setScoreModal({ open: false, match: null, home: 0, away: 0 })} title="Submit Score"
                footer={<>
                    <button onClick={() => setScoreModal({ open: false, match: null, home: 0, away: 0 })} className="px-4 py-2 text-sm border rounded-lg">Cancel</button>
                    <button onClick={submitScore} className="px-4 py-2 text-sm bg-brand-primary text-white rounded-lg font-semibold">Submit (Approval)</button>
                </>}
            >
                <p className="text-xs text-gray-500 mb-3">Score change requires approval (maker-checker).</p>
                <div className="flex gap-3">
                    <div className="flex-1">
                        <label className="text-xs text-gray-500 block mb-1">Home</label>
                        <input type="number" min={0} value={scoreModal.home} onChange={(e) => setScoreModal({ ...scoreModal, home: parseInt(e.target.value) || 0 })} className="w-full border rounded-lg px-3 py-2 text-sm" />
                    </div>
                    <div className="flex-1">
                        <label className="text-xs text-gray-500 block mb-1">Away</label>
                        <input type="number" min={0} value={scoreModal.away} onChange={(e) => setScoreModal({ ...scoreModal, away: parseInt(e.target.value) || 0 })} className="w-full border rounded-lg px-3 py-2 text-sm" />
                    </div>
                </div>
            </Modal>

            <Modal open={statusModal.open} onClose={() => setStatusModal({ open: false, match: null, status: 'LIVE' })} title="Submit Status Change"
                footer={<>
                    <button onClick={() => setStatusModal({ open: false, match: null, status: 'LIVE' })} className="px-4 py-2 text-sm border rounded-lg">Cancel</button>
                    <button onClick={submitStatus} className="px-4 py-2 text-sm bg-brand-primary text-white rounded-lg font-semibold">Submit (Approval)</button>
                </>}
            >
                <div>
                    <label className="text-xs text-gray-500 block mb-1">New Status</label>
                    <select value={statusModal.status} onChange={(e) => setStatusModal({ ...statusModal, status: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm">
                        <option value="SCHEDULED">Scheduled</option>
                        <option value="LIVE">Live</option>
                        <option value="HALFTIME">Halftime</option>
                        <option value="FINISHED">Finished</option>
                        <option value="POSTPONED">Postponed</option>
                        <option value="CANCELLED">Cancelled</option>
                    </select>
                </div>
            </Modal>

            <Modal open={eventModal.open} onClose={() => setEventModal({ open: false, match: null, eventType: 'GOAL', minute: 1, teamId: '', playerName: '' })} title="Submit Match Event"
                footer={<>
                    <button onClick={() => setEventModal({ open: false, match: null, eventType: 'GOAL', minute: 1, teamId: '', playerName: '' })} className="px-4 py-2 text-sm border rounded-lg">Cancel</button>
                    <button onClick={submitEvent} className="px-4 py-2 text-sm bg-brand-primary text-white rounded-lg font-semibold">Submit (Approval)</button>
                </>}
            >
                <div className="space-y-3">
                    <div>
                        <label className="text-xs text-gray-500 block mb-1">Event Type</label>
                        <select value={eventModal.eventType} onChange={(e) => setEventModal({ ...eventModal, eventType: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm">
                            <option value="GOAL">Goal</option>
                            <option value="OWN_GOAL">Own Goal</option>
                            <option value="YELLOW_CARD">Yellow Card</option>
                            <option value="RED_CARD">Red Card</option>
                            <option value="SUBSTITUTION">Substitution</option>
                            <option value="PENALTY_MISSED">Penalty Missed</option>
                        </select>
                    </div>
                    <div>
                        <label className="text-xs text-gray-500 block mb-1">Minute</label>
                        <input type="number" min={1} max={130} value={eventModal.minute} onChange={(e) => setEventModal({ ...eventModal, minute: parseInt(e.target.value) || 1 })} className="w-full border rounded-lg px-3 py-2 text-sm" />
                    </div>
                    <div>
                        <label className="text-xs text-gray-500 block mb-1">Team (Home or Away ID)</label>
                        <input type="text" value={eventModal.teamId} onChange={(e) => setEventModal({ ...eventModal, teamId: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" />
                        <p className="text-xs text-gray-400 mt-1">Home: {eventModal.match?.homeTeamId} · Away: {eventModal.match?.awayTeamId}</p>
                    </div>
                    <div>
                        <label className="text-xs text-gray-500 block mb-1">Player Name (optional)</label>
                        <input type="text" value={eventModal.playerName} onChange={(e) => setEventModal({ ...eventModal, playerName: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" />
                    </div>
                </div>
            </Modal>
        </div>
    );
}