'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const TABS = [
    { label: 'Overview', href: '/admin/football' },
    { label: 'Teams', href: '/admin/football/teams' },
    { label: 'Matches', href: '/admin/football/matches' },
    { label: 'Change Logs', href: '/admin/football/change-logs' },
    { label: 'Data Sources', href: '/admin/football/data-sources' },
];

export default function FootballLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    return (
        <div>
            <div className="flex gap-1 border-b mb-4">
                {TABS.map((t) => {
                    const active = pathname === t.href;
                    return (
                        <Link
                            key={t.href}
                            href={t.href}
                            className={`px-4 py-2 text-sm rounded-t-lg transition ${active
                                    ? 'border-b-2 border-brand-primary text-brand-primary font-bold bg-brand-primary/5'
                                    : 'text-gray-600 hover:bg-gray-100'
                                }`}
                        >
                            {t.label}
                        </Link>
                    );
                })}
            </div>
            {children}
        </div>
    );
}