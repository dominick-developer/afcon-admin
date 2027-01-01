'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { auth } from '@/lib/auth';

const ADMIN_NAV = [
  { label: 'Overview', href: '/dashboard', icon: '◫' },
  { label: 'Analytics', href: '/analytics', icon: '⌁' },
  { label: 'User Management', href: '/users', icon: '♙' },
  { label: 'Business Mgmt', href: '/businesses', icon: '▦' },
  { label: 'Football', href: '/admin/football', icon: '⚽' },
  { label: 'Team Reps', href: '/admin/team-reps', icon: '♧' },
  { label: 'Team Announcements', href: '/admin/team-announcements', icon: '◉' },
  { label: 'News', href: '/admin/news', icon: '▤' },
  { label: 'Partners', href: '/admin/partners', icon: '◇' },
  { label: 'Tourism', href: '/admin/tourism', icon: '⌖' },
  { label: 'Marketplace', href: '/admin/marketplace', icon: '▣' },
  { label: 'Accommodation', href: '/admin/accommodation', icon: '⌂' },
  { label: 'Transport', href: '/admin/transport', icon: '↗' },
  { label: 'Events', href: '/admin/events', icon: '✳' },
  { label: 'Community', href: '/admin/community', icon: '♧' },
  { label: 'Opportunities', href: '/admin/opportunities', icon: '✦' },
  { label: 'Advertisements', href: '/admin/advertisements', icon: '▱' },
  { label: 'Subscriptions', href: '/admin/subscriptions', icon: '↻' },
  { label: 'Payments', href: '/admin/payments', icon: '＄' },
  { label: 'Notifications', href: '/admin/notifications', icon: '♢' },
  { label: 'Content', href: '/admin/content', icon: '▧' },
  { label: 'Reports', href: '/reports', icon: '⚑' },
  { label: 'Audit Logs', href: '/audit-logs', icon: '≋' },
  { label: 'Administration', href: '/admin/administration', icon: '⊙' },
  { label: 'Settings', href: '/settings', icon: '⚙' },
];

const MEDIA_PARTNER_NAV = [
  { label: 'My Articles', href: '/partner/my-articles', icon: '▤' },
  { label: 'Submit Article', href: '/partner/submit', icon: '＋' },
];

const ADMIN_ROLES = [
  'admin', 'super_admin', 'country_admin',
  'data_operator', 'data_verifier', 'football_editor',
];

type SidebarProps = {
  mobileOpen?: boolean;
  onClose?: () => void;
};

export function Sidebar({ mobileOpen = false, onClose = () => undefined }: SidebarProps) {
  const pathname = usePathname();
  const [navItems, setNavItems] = useState<typeof ADMIN_NAV>([]);
  const [userName, setUserName] = useState<string>('Admin');

  useEffect(() => {
    const user = auth.getUser();
    const roles = Array.isArray(user?.roles)
      ? user.roles.filter((role): role is string => typeof role === 'string').map((role) => role.toLowerCase())
      : [];
    const isAdmin = roles.some((r) => ADMIN_ROLES.includes(r));
    const isMediaPartner = roles.includes('media_partner_editor');

    if (isAdmin) {
      setNavItems(ADMIN_NAV);
      setUserName('Admin');
    } else if (isMediaPartner) {
      setNavItems(MEDIA_PARTNER_NAV);
      setUserName('Partner');
    }
  }, []);

  return (
    <>
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={onClose}
          className="fixed inset-0 z-40 cursor-default bg-slate-950/50 backdrop-blur-[2px] md:hidden"
        />
      )}
      <aside
        aria-label="Main navigation"
        className={`fixed inset-y-0 left-0 z-50 flex w-[min(19rem,86vw)] shrink-0 flex-col bg-brand-dark text-white shadow-2xl transition-transform duration-300 ease-out md:sticky md:top-0 md:h-screen md:w-64 md:translate-x-0 md:shadow-none ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div className="flex items-center justify-between border-b border-white/10 p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-primary text-[10px] font-black tracking-tight shadow-lg shadow-black/10">
              MAVO
            </div>
            <div>
              <div className="text-sm font-extrabold tracking-[0.12em]">Mavo Africa</div>
              <div className="mt-0.5 text-[11px] font-medium text-brand-accent">{userName} portal</div>
            </div>
          </div>
          <button type="button" onClick={onClose} aria-label="Close menu" className="rounded-lg p-2 text-white/70 transition hover:bg-white/10 hover:text-white md:hidden">
            <span aria-hidden="true">✕</span>
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto overscroll-contain p-3">
          {navItems.map((item) => {
            const active = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href + '/'));
            return (
              <Link
                key={item.label}
                href={item.href}
                onClick={onClose}
                aria-current={active ? 'page' : undefined}
                className={`group flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition-all duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent ${active
                  ? 'bg-white/14 text-white shadow-inner'
                  : 'text-white/75 hover:translate-x-0.5 hover:bg-white/8 hover:text-white'
                }`}
              >
                <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-base ${active ? 'bg-brand-primary text-white' : 'bg-white/8 text-white/70 group-hover:bg-white/12'}`} aria-hidden="true">{item.icon}</span>
                <span>{item.label}</span>
                {active && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-brand-accent" />}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-4 text-[11px] text-white/45">
          <div className="font-semibold tracking-wide text-white/70">MAVO AFRICA LIMITED</div>
          <div className="mt-1">Mavo Africa · Administration</div>
        </div>
      </aside>
    </>
  );
}