'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { auth } from '@/lib/auth';

const ADMIN_NAV = [
  { label: 'Overview', href: '/dashboard', icon: '📊' },
  { label: 'Analytics', href: '/analytics', icon: '📈' },
  { label: 'User Management', href: '/users', icon: '👥' },
  { label: 'Business Mgmt', href: '/businesses', icon: '🏢' },
  { label: 'Football', href: '/admin/football', icon: '⚽' },
  { label: 'Team Reps', href: '/admin/team-reps', icon: '👤' },
  { label: 'Team Announcements', href: '/admin/team-announcements', icon: '📢' },
  { label: 'News', href: '/admin/news', icon: '📰' },
  { label: 'Partners', href: '/admin/partners', icon: '🤝' },
  { label: 'Tourism', href: '/admin/tourism', icon: '🌍' },
  { label: 'Marketplace', href: '/admin/marketplace', icon: '🛒' },
  { label: 'Accommodation', href: '/admin/accommodation', icon: '🏨' },
  { label: 'Transport', href: '/admin/transport', icon: '🚗' },
  { label: 'Events', href: '/admin/events', icon: '🎉' },
  { label: 'Community', href: '/admin/community', icon: '📣' },
  { label: 'Opportunities', href: '/admin/opportunities', icon: '💼' },
  { label: 'Advertisements', href: '/admin/advertisements', icon: '📢' },
  { label: 'Subscriptions', href: '/admin/subscriptions', icon: '💳' },
  { label: 'Payments', href: '/admin/payments', icon: '💰' },
  { label: 'Notifications', href: '/admin/notifications', icon: '🔔' },
  { label: 'Content', href: '/admin/content', icon: '📄' },
  { label: 'Reports', href: '/reports', icon: '🚩' },
  { label: 'Audit Logs', href: '/audit-logs', icon: '📋' },
  { label: 'Administration', href: '/admin/administration', icon: '🛡️' },
  { label: 'Settings', href: '/settings', icon: '⚙️' },
];

const MEDIA_PARTNER_NAV = [
  { label: 'My Articles', href: '/partner/my-articles', icon: '📰' },
  { label: 'Submit Article', href: '/partner/submit', icon: '✏️' },
];

const ADMIN_ROLES = [
  'admin', 'super_admin', 'country_admin',
  'data_operator', 'data_verifier', 'football_editor',
];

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
    <aside className="w-64 bg-brand-dark text-white flex-shrink-0 min-h-screen flex flex-col">
      <div className="p-4 border-b border-white/10">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-brand-primary rounded-lg flex items-center justify-center">
            <span className="font-bold">A</span>
          </div>
          <div>
            <div className="font-bold text-sm">MAVO AFRICA</div>
            <div className="text-xs text-brand-accent">{userName} · 2026</div>
          </div>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto p-2">
        {navItems.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.label}
              href={item.href}
              className={`px-3 py-2 rounded-lg text-sm flex items-center gap-2 transition ${active
                  ? 'bg-brand-primary text-white font-semibold'
                  : 'text-white/80 hover:bg-white/10'
                }`}
            >
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/10 text-xs text-white/50">
        v0.1.0 · TANZATECH
      </div>
    </aside>
  );
}