'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { auth, AdminUser } from '@/lib/auth';

type HeaderProps = {
  title: string;
  onMenuClick?: () => void;
};

export function Header({ title, onMenuClick }: HeaderProps) {
  const router = useRouter();
  const [user, setUser] = useState<AdminUser | null>(null);

  useEffect(() => {
    setUser(auth.getUser());
  }, []);

  function handleLogout() {
    auth.clear();
    router.push('/login');
  }

  return (
    <header className="sticky top-0 z-30 flex min-h-[72px] items-center justify-between gap-3 border-b border-gray-200/80 bg-white/90 px-4 py-3 shadow-[0_2px_12px_rgba(15,40,28,0.025)] backdrop-blur-xl sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation"
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-gray-200 text-gray-700 transition hover:bg-gray-50 md:hidden"
        >
          <span aria-hidden="true" className="text-xl">☰</span>
        </button>
        <div className="min-w-0">
          <div className="truncate text-[10px] font-bold uppercase tracking-[0.18em] text-brand-primary">Administration</div>
          <h1 className="truncate text-lg font-bold tracking-tight text-gray-900 sm:text-xl">{title}</h1>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <div className="hidden max-w-[240px] text-right sm:block">
          <div className="truncate text-xs font-semibold text-gray-900">{user?.email ?? 'Admin'}</div>
          <div className="truncate text-[11px] text-gray-500">{user?.roles?.join(', ')}</div>
        </div>
        <button
          onClick={handleLogout}
          className="rounded-xl border border-brand-danger/25 px-3 py-2 text-xs font-semibold text-brand-danger transition hover:border-brand-danger/50 hover:bg-red-50 sm:px-4 sm:text-sm"
        >
          Toka
        </button>
      </div>
    </header>
  );
}