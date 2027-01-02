'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { auth, AdminUser } from '@/lib/auth';

export function Header({ title }: { title: string }) {
  const router = useRouter();
  const [user, setUser] = useState<AdminUser | null>(null);

  useEffect(() => { setUser(auth.getUser()); }, []);

  function handleLogout() {
    auth.clear();
    router.push('/login');
  }

  const initials = (user?.email ?? 'AD').slice(0, 2).toUpperCase();

  return (
    <header className="sticky top-0 z-30 flex min-h-[76px] items-center justify-between gap-4 border-b border-[#e7ebf1] bg-white/90 px-5 py-3 backdrop-blur-xl md:px-8">
      <div className="min-w-0">
        <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#8b97a8]">MAVO AFRICA / ADMINISTRATION</div>
        <h1 className="mt-1 truncate text-xl font-bold tracking-tight text-[#10233f] md:text-[22px]">{title}</h1>
      </div>
      <div className="flex items-center gap-3">
        <div className="hidden h-10 w-10 items-center justify-center rounded-full bg-[#e8f5ee] text-xs font-bold text-[#07824f] sm:flex">{initials}</div>
        <div className="hidden text-right sm:block">
          <div className="max-w-[220px] truncate text-xs font-semibold text-[#10233f]">{user?.email ?? 'Admin'}</div>
          <div className="mt-0.5 text-[10px] text-[#7b8797]">{user?.roles?.join(' · ')}</div>
        </div>
        <button onClick={handleLogout}
          className="rounded-xl border border-[#f0d6d3] bg-[#fff8f7] px-3.5 py-2 text-xs font-semibold text-[#b84a42] transition hover:bg-[#fff0ee]">
          Sign out
        </button>
      </div>
    </header>
  );
}
