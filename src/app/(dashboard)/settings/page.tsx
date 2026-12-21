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
    <div className="space-y-4">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 text-sm">{error}</div>
      )}

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="font-semibold mb-4">System Settings</h2>
        {loading && <div className="text-gray-500">Inapakia...</div>}
        {!loading && settings.length === 0 && (
          <p className="text-sm text-gray-500">
            Hakuna settings bado. Settings zitaongezwa baadaye kupitia backend.
          </p>
        )}
        {settings.map((s) => (
          <div key={s.id} className="border-b last:border-0 py-3">
            <div className="font-mono text-sm font-medium">{s.settingKey}</div>
            <pre className="text-xs text-gray-600 mt-1 bg-gray-50 rounded p-2 overflow-auto">
              {JSON.stringify(s.settingValue, null, 2)}
            </pre>
          </div>
        ))}
      </div>
    </div>
  );
}
