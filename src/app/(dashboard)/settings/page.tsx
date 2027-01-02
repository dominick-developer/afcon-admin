'use client';

import { useEffect, useState } from 'react';
import { adminApi } from '@/lib/api';

export default function SettingsPage() {
  const [settings, setSettings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  function load() {
    setLoading(true);
    adminApi.settings()
      .then((res) => setSettings(res ?? []))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }

  useEffect(() => { load(); }, []);

  return (
    <div className="space-y-6">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 text-sm">{error}</div>
      )}

      <div className="overflow-hidden rounded-2xl border border-[#e7ebf1] bg-white shadow-[0_8px_28px_rgba(16,35,63,0.045)]">
        <div className="border-b border-[#edf1f6] bg-[#f8fafc] px-6 py-5"><h2 className="text-base font-extrabold tracking-tight text-[#172b4d]">System Settings</h2><p className="mt-1 text-xs text-[#718096]">Configuration values currently provided by the platform backend.</p></div><div className="p-6">
        {loading && <div className="text-gray-500">Inapakia...</div>}
        {!loading && settings.length === 0 && (
          <p className="text-sm text-gray-500">
            Hakuna settings bado. Settings zitaongezwa baadaye kupitia backend.
          </p>
        )}
        {settings.map((s) => (
          <div key={s.id} className="border-b border-[#edf1f6] py-4 last:border-0">
            <div className="font-mono text-xs font-bold tracking-wide text-[#315b86]">{s.settingKey}</div>
            <pre className="mt-2 overflow-auto rounded-xl border border-[#e8edf4] bg-[#f8fafc] p-3 text-xs leading-5 text-[#536176]">
              {JSON.stringify(s.settingValue, null, 2)}
            </pre>
          </div>
        ))}
      </div></div>
    </div>
  );
}
