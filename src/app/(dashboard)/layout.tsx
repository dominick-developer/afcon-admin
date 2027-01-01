'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { auth } from '@/lib/auth';
import { Sidebar } from '@/components/Sidebar';
import { Header } from '@/components/Header';

const ADMIN_ROLES = [
  'admin',
  'super_admin',
  'country_admin',
  'data_operator',
  'data_verifier',
  'football_editor',
];

const MEDIA_PARTNER_ROLE = 'media_partner_editor';

const PAGE_TITLES: Record<string, string> = {
  '/dashboard': 'Dashboard Overview',
  '/analytics': 'Analytics',
  '/users': 'User Management',
  '/businesses': 'Business Management',
  '/reports': 'Reports Queue',
  '/audit-logs': 'Audit Logs',
  '/settings': 'System Settings',
  '/admin/news': 'News Management',
  '/admin/partners': 'Media Partners',
  '/admin/team-reps': 'Team Representatives',
  '/admin/team-announcements': 'Team Announcements',
  '/partner/my-articles': 'My Articles',
  '/partner/submit': 'Submit Article',
};

function getTitle(pathname: string): string {
  if (PAGE_TITLES[pathname]) return PAGE_TITLES[pathname];
  if (pathname.startsWith('/admin/')) {
    const mod = pathname.slice(7).split('/')[0];
    const labels: Record<string, string> = {
      football: 'Football Management',
      tourism: 'Tourism Management',
      marketplace: 'Marketplace',
      accommodation: 'Accommodation',
      transport: 'Transport',
      events: 'Events',
      community: 'Community',
      opportunities: 'Opportunities',
      advertisements: 'Advertisements',
      subscriptions: 'Subscriptions',
      payments: 'Payments',
      notifications: 'Notifications',
      content: 'Content Management',
      administration: 'Administration',
    };
    return labels[mod] ?? 'Admin';
  }
  return 'Admin';
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [ready, setReady] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => {
    setReady(false);
    if (!auth.isAuthenticated()) {
      router.replace('/login');
      return;
    }

    const user = auth.getUser();
    const roles = Array.isArray(user?.roles)
      ? user.roles.filter((role): role is string => typeof role === 'string')
          .map((role) => role.toLowerCase())
      : [];
    const isAdmin = roles.some((role) => ADMIN_ROLES.includes(role));
    const isMediaPartner = roles.includes(MEDIA_PARTNER_ROLE);
    const isPartnerRoute = pathname.startsWith('/partner/');

    if (!isAdmin && !(isMediaPartner && isPartnerRoute)) {
      router.replace(isMediaPartner ? '/partner/my-articles' : '/login');
      return;
    }

    setReady(true);
  }, [router, pathname]);

  useEffect(() => {
    setMobileNavOpen(false);
  }, [pathname]);

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div role="status" aria-label="Loading dashboard" className="h-10 w-10 animate-spin rounded-full border-2 border-gray-200 border-b-brand-primary" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen">
      <Sidebar mobileOpen={mobileNavOpen} onClose={() => setMobileNavOpen(false)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header title={getTitle(pathname)} onMenuClick={() => setMobileNavOpen(true)} />
        <main className="min-w-0 flex-1 overflow-x-hidden p-4 sm:p-6 lg:p-8">
          <div className="mx-auto w-full max-w-[1600px]">{children}</div>
        </main>
      </div>
    </div>
  );
}