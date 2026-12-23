'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

// Section 32: 20 main navigation items.
// Real pages = custom (dashboard, users, businesses, reports, audit-logs, settings)
// Generic pages = /admin/[module] (14 modules)
const NAV_ITEMS: { label: string; href: string; icon: string }[] = [
  { label: 'Overview',          href: '/dashboard',            icon: 'ðŸ“Š' },
  { label: 'User Management',   href: '/users',                icon: 'ðŸ‘¥' },
  { label: 'Business Mgmt',     href: '/businesses',           icon: 'ðŸ¢' },
  { label: 'Football',          href: '/admin/football',       icon: 'âš½' },
  { label: 'Tourism',           href: '/admin/tourism',        icon: 'ðŸŒ' },
  { label: 'Marketplace',       href: '/admin/marketplace',    icon: 'ðŸ›’' },
  { label: 'Accommodation',     href: '/admin/accommodation',  icon: 'ðŸ¨' },
  { label: 'Transport',         href: '/admin/transport',      icon: 'ðŸš—' },
  { label: 'Events',            href: '/admin/events',         icon: 'ðŸŽ‰' },
  { label: 'Community',         href: '/admin/community',      icon: 'ðŸ“£' },
  { label: 'Opportunities',     href: '/admin/opportunities',  icon: 'ðŸ’¼' },
  { label: 'Advertisements',    href: '/admin/advertisements', icon: 'ðŸ“¢' },
  { label: 'Subscriptions',     href: '/admin/subscriptions',  icon: 'ðŸ’³' },
  { label: 'Payments',          href: '/admin/payments',       icon: 'ðŸ’°' },
  { label: 'Notifications',     href: '/admin/notifications',  icon: 'ðŸ””' },
  { label: 'Content',           href: '/admin/content',        icon: 'ðŸ“' },
  { label: 'Reports',           href: '/reports',              icon: 'ðŸš©' },
  { label: 'Audit Logs',        href: '/audit-logs',           icon: 'ðŸ“‹' },
  { label: 'Administration',    href: '/admin/administration', icon: 'ðŸ›¡ï¸' },
  { label: 'Settings',          href: '/settings',             icon: 'âš™ï¸' },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 bg-brand-dark text-white flex-shrink-0 min-h-screen flex flex-col">
      <div className="p-4 border-b border-white/10">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-brand-primary rounded-lg flex items-center justify-center">
            <span className="font-bold">A</span>
          </div>
          <div>
            <div className="font-bold text-sm">MAVO AFRICA</div>
            <div className="text-xs text-brand-accent">Admin 2026</div>
          </div>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto p-2">
        {NAV_ITEMS.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.label}
              href={item.href}
              className={`px-3 py-2 rounded-lg text-sm flex items-center gap-2 transition ${
                active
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
        v0.1.0 Â· TANZATECH
      </div>
    </aside>
  );
}
