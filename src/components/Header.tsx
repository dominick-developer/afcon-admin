'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { auth, AdminUser } from '@/lib/auth';

export function Header({ title }: { title: string }) {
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
    <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
      <h1 className="text-xl font-semibold text-gray-900">{title}</h1>
      <div className="flex items-center gap-3">
        <div className="text-right text-xs">
          <div className="font-medium text-gray-900">{user?.email ?? 'Admin'}</div>
          <div className="text-gray-500">{user?.roles?.join(', ')}</div>
        </div>
        <button
          onClick={handleLogout}
          className="px-3 py-1.5 text-sm text-brand-danger border border-brand-danger rounded-lg hover:bg-red-50 transition"
        >
          Toka
        </button>
      </div>
    </header>
  );
}
