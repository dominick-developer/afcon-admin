'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { auth } from '@/lib/auth';
import { Sidebar } from '@/components/Sidebar';
import { Header } from '@/components/Header';

const ADMIN_ROLES = [
  'admin', 'super_admin', 'country_admin', 'data_operator',
  'data_verifier', 'football_editor', 'media_partner_editor',
];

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
    const mod = pathname.slice(7);
    const labels: Record<string, string> = {
      football: 'Football Management', tourism: 'Tourism Management',
      marketplace: 'Marketplace', accommodation: 'Accommodation',
      transport: 'Transport', events: 'Events', community: 'Community',
      opportunities: 'Opportunities', advertisements: 'Advertisements',
      subscriptions: 'Subscriptions', payments: 'Payments',
      notifications: 'Notifications', content: 'Content Management',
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

  useEffect(() => {
    if (!auth.isAuthenticated()) { router.replace('/login'); return; }
    const user = auth.getUser();
    const isAdmin = user?.roles?.some((role) => ADMIN_ROLES.includes(role.toLowerCase()));
    if (!isAdmin) { auth.clear(); router.replace('/login'); return; }
    setReady(true);
  }, [router]);

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f4f6f9]">
        <div className="h-10 w-10 animate-spin rounded-full border-[3px] border-[#dce9e1] border-t-[#07824f]" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#f4f6f9]">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header title={getTitle(pathname)} />
        <main className="mx-auto w-full max-w-[1680px] flex-1 overflow-auto px-4 py-5 md:px-7 md:py-7 xl:px-9">
          {children}
        </main>
      </div>
    </div>
  );
}
