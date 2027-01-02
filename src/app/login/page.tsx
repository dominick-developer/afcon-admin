'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { auth } from '@/lib/auth';

export default function LoginPage() {
    const router = useRouter();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setLoading(true);
        setError(null);
        try {
            const res = await api.post<{
                accessToken: string;
                refreshToken: string;
                user: { id: string; email?: string; phone?: string; roles: string[] };
            }>('/auth/login', { email, password });

            // Check kama ni admin
            const isAdmin = res.user.roles.some(
                (r) => r.toLowerCase() === 'admin' || r.toLowerCase() === 'super_admin',
            );
            if (!isAdmin) {
                setError('Akaunti hii haina ruhusa ya admin.');
                setLoading(false);
                return;
            }

            auth.setToken(res.accessToken);
            auth.setUser(res.user);
            router.replace('/dashboard');
        } catch (e: any) {
            setError(e.message ?? 'Login imeshindikana');
        } finally {
            setLoading(false);
        }
    }

    return (
        <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#f3f6fb] px-4 py-10">
            <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-[#dce9f7] blur-3xl" />
            <div className="pointer-events-none absolute -bottom-40 -right-28 h-[28rem] w-[28rem] rounded-full bg-[#e2efe9] blur-3xl" />
            <div className="relative grid w-full max-w-5xl overflow-hidden rounded-[2rem] border border-white/80 bg-white shadow-[0_32px_90px_rgba(16,35,63,0.14)] lg:min-h-[620px] lg:grid-cols-[1.02fr_0.98fr]">
                <section className="relative hidden overflow-hidden bg-[#102b49] p-12 text-white lg:flex lg:flex-col lg:justify-between">
                    <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full border border-white/10" />
                    <div className="absolute -right-12 -top-12 h-56 w-56 rounded-full border border-white/10" />
                    <div className="absolute -bottom-28 -left-24 h-80 w-80 rounded-full bg-[#07824f]/30 blur-2xl" />
                    <div className="relative z-10 flex items-center gap-3">
                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-xl font-black text-[#102b49] shadow-lg">M</div>
                        <div>
                            <div className="text-sm font-extrabold tracking-[0.16em]">MAVO AFRICA</div>
                            <div className="mt-0.5 text-xs text-white/60">Administration workspace</div>
                        </div>
                    </div>
                    <div className="relative z-10 max-w-md">
                        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#d4e7f7]">
                            <span className="h-1.5 w-1.5 rounded-full bg-[#55d69a]" />
                            Secure operations
                        </div>
                        <h1 className="text-4xl font-black leading-[1.12] tracking-[-0.04em] xl:text-5xl">
                            One workspace.<br />A connected Africa.
                        </h1>
                        <p className="mt-5 max-w-sm text-sm leading-7 text-white/65">
                            Manage the MAVO Africa platform, support its community and keep operations moving from one secure place.
                        </p>
                    </div>
                    <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-5 text-xs text-white/45">
                        <span>© {new Date().getFullYear()} MAVO Africa</span>
                        <span>Authorized personnel only</span>
                    </div>
                </section>

                <section className="flex items-center justify-center px-6 py-10 sm:px-12 lg:px-14">
                    <div className="w-full max-w-md">
                        <div className="mb-9 lg:hidden">
                            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#102b49] text-2xl font-black text-white shadow-lg">M</div>
                            <div className="mt-3 text-center text-sm font-extrabold tracking-[0.14em] text-[#102b49]">MAVO AFRICA</div>
                        </div>
                        <div className="mb-8">
                            <div className="text-xs font-bold uppercase tracking-[0.16em] text-[#07824f]">Admin portal</div>
                            <h2 className="mt-3 text-3xl font-black tracking-[-0.04em] text-[#172b4d]">Welcome back</h2>
                            <p className="mt-2 text-sm leading-6 text-[#718096]">Ingia kwenye dashboard ya usimamizi.</p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-5">
                            {error && (
                                <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-5 text-red-700">
                                    {error}
                                </div>
                            )}

                            <div>
                                <label className="mb-2 block text-xs font-bold uppercase tracking-[0.08em] text-[#536176]">Email address</label>
                                <input
                                    type="email"
                                    required
                                    autoComplete="username"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="admin@mavoafrica.com"
                                    className="h-12 w-full rounded-xl border border-[#dfe5ee] bg-[#f8fafc] px-4 text-sm text-[#172b4d] outline-none transition placeholder:text-[#9aa5b5] focus:border-brand-primary focus:bg-white focus:ring-4 focus:ring-brand-primary/10"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-xs font-bold uppercase tracking-[0.08em] text-[#536176]">Password</label>
                                <input
                                    type="password"
                                    required
                                    autoComplete="current-password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="Enter your password"
                                    className="h-12 w-full rounded-xl border border-[#dfe5ee] bg-[#f8fafc] px-4 text-sm text-[#172b4d] outline-none transition placeholder:text-[#9aa5b5] focus:border-brand-primary focus:bg-white focus:ring-4 focus:ring-brand-primary/10"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="flex h-12 w-full items-center justify-center rounded-xl bg-brand-primary px-5 text-sm font-extrabold text-white shadow-[0_10px_24px_rgba(7,130,79,0.22)] transition hover:-translate-y-0.5 hover:bg-brand-dark hover:shadow-[0_14px_30px_rgba(7,130,79,0.28)] disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {loading ? 'Inaingia...' : 'Ingia kwenye dashboard'}
                            </button>
                        </form>

                        <div className="mt-8 flex items-start gap-3 rounded-xl border border-[#e7ebf1] bg-[#f8fafc] p-4">
                            <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#e9f2fb] text-[#315b86]">
                                <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4" aria-hidden="true">
                                    <path d="M7 10V7a5 5 0 0 1 10 0v3m-11 0h12a1 1 0 0 1 1 1v9H5v-9a1 1 0 0 1 1-1Z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                                </svg>
                            </div>
                            <p className="text-xs leading-5 text-[#718096]">
                                Admin access only. Kama huna akaunti ya admin, wasiliana na msimamizi.
                            </p>
                        </div>
                    </div>
                </section>
            </div>
        </main>
    );
}