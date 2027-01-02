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
  { label: 'Tourism', href: '/admin/tourism', icon: '✧' },
  { label: 'Marketplace', href: '/admin/marketplace', icon: '▣' },
  { label: 'Accommodation', href: '/admin/accommodation', icon: '⌂' },
  { label: 'Transport', href: '/admin/transport', icon: '↗' },
  { label: 'Events', href: '/admin/events', icon: '✳' },
  { label: 'Community', href: '/admin/community', icon: '◎' },
  { label: 'Opportunities', href: '/admin/opportunities', icon: '▱' },
  { label: 'Advertisements', href: '/admin/advertisements', icon: '◈' },
  { label: 'Subscriptions', href: '/admin/subscriptions', icon: '▧' },
  { label: 'Payments', href: '/admin/payments', icon: '＄' },
  { label: 'Notifications', href: '/admin/notifications', icon: '♧' },
  { label: 'Content', href: '/admin/content', icon: '▤' },
  { label: 'Reports', href: '/reports', icon: '⚑' },
  { label: 'Audit Logs', href: '/audit-logs', icon: '≋' },
  { label: 'Administration', href: '/admin/administration', icon: '⛨' },
  { label: 'Settings', href: '/settings', icon: '⚙' },
];

const MEDIA_PARTNER_NAV = [
  { label: 'My Articles', href: '/partner/my-articles', icon: '▤' },
  { label: 'Submit Article', href: '/partner/submit', icon: '✎' },
];

const ADMIN_ROLES = ['admin', 'super_admin', 'country_admin', 'data_operator', 'data_verifier', 'football_editor'];

export function Sidebar() {
  const pathname = usePathname();
  const [navItems, setNavItems] = useState<typeof ADMIN_NAV>([]);
  const [userName, setUserName] = useState<string>('Admin');

  useEffect(() => {
    const user = auth.getUser();
    const roles = user?.roles?.map((r) => r.toLowerCase()) ?? [];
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
    <aside className="w-[264px] bg-[#0b1f3a] text-white flex-shrink-0 h-screen sticky top-0 flex flex-col border-r border-white/10">
      <div className="px-5 py-6 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#0b9b61] to-[#08734b] flex items-center justify-center shadow-lg shadow-emerald-950/20">
            <span className="text-lg font-extrabold tracking-tight">M</span>
          </div>
          <div className="min-w-0">
            <div className="font-extrabold text-[13px] tracking-[0.14em]">MAVO AFRICA</div>
            <div className="text-[11px] text-white/50 mt-1">{userName} workspace</div>
          </div>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const active = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href + '/'));
          return (
            <Link key={item.label} href={item.href}
              className={`group flex items-center gap-3 rounded-xl px-3 py-[10px] text-[13px] font-medium transition-all duration-200 ${active
                ? 'bg-white text-[#0b1f3a] shadow-sm'
                : 'text-white/65 hover:text-white hover:bg-white/[0.08]'}`}>
              <span className={`w-7 h-7 rounded-lg flex items-center justify-center text-[15px] ${active ? 'bg-[#e7f5ed] text-[#07824f]' : 'bg-white/[0.07] text-white/65 group-hover:text-white'}`}>{item.icon}</span>
              <span className="truncate">{item.label}</span>
              {active && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[#07824f]" />}
            </Link>
          );
        })}
      </nav>

      <div className="px-5 py-4 border-t border-white/10">
        <div className="text-[10px] font-semibold tracking-[0.16em] text-white/35">MAVO AFRICA PLATFORM</div>
        <div className="text-[11px] text-white/45 mt-1">Admin workspace · v0.1.0</div>
      </div>
    </aside>
  );
}
