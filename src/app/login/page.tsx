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

            const roles = Array.isArray(res.user?.roles)
                ? res.user.roles.map((role) => String(role).toLowerCase())
                : [];
            const adminRoles = [
                'admin', 'super_admin', 'country_admin',
                'data_operator', 'data_verifier', 'football_editor',
            ];
            const isAdmin = roles.some((role) => adminRoles.includes(role));
            const isMediaPartner = roles.includes('media_partner_editor');
            if (!isAdmin && !isMediaPartner) {
                setError('Akaunti hii haina ruhusa ya admin.');
                setLoading(false);
                return;
            }

            auth.setToken(res.accessToken);
            auth.setUser(res.user);
            router.replace(isMediaPartner && !isAdmin ? '/partner/my-articles' : '/dashboard');
        } catch (e: any) {
            setError(e.message ?? 'Login imeshindikana');
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
            <div className="w-full max-w-md">
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-brand-primary text-white text-sm font-black tracking-tight mb-4">
                        MAVO
                    </div>
                    <h1 className="text-2xl font-black tracking-tight text-gray-900">
                        Mavo Africa Admin
                    </h1>
                    <p className="text-sm text-gray-500 mt-1">
                        Ingia kwenye dashboard ya usimamizi
                    </p>
                </div>

                <form
                    onSubmit={handleSubmit}
                    className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-4"
                >
                    {error && (
                        <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 text-sm">
                            {error}
                        </div>
                    )}

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Email
                        </label>
                        <input
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="admin@MavoAfrica.com"
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-primary outline-none"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Password
                        </label>
                        <input
                            type="password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢"
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-primary outline-none"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-3 bg-brand-primary text-white font-bold rounded-lg hover:bg-brand-dark disabled:opacity-50"
                    >
                        {loading ? 'Inaingia...' : 'Ingia'}
                    </button>
                </form>

                <p className="text-center text-xs text-gray-400 mt-6">
                    Access for authorised administrators and media partners.
                </p>
                <p className="text-center text-[11px] text-gray-400 mt-2">
                    Owned and operated by MAVO AFRICA LIMITED
                </p>
            </div>
        </div>
    );
}