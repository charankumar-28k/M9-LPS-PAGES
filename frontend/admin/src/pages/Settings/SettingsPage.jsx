import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabaseClient.js';
import { createAuthenticatedApiClient } from '../../../../../shared/auth/apiClient.js';

const apiFetch = createAuthenticatedApiClient(async () => {
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data?.session?.access_token || null;
});

function Toggle({ on, onChange, label }) {
  return (
    <div className="flex items-center justify-between border-b border-cardBorder/60 py-3 last:border-0">
      <span>{label}</span>
      <button role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)} className={`relative h-[22px] w-10 rounded-full transition-colors ${on ? 'bg-gold' : 'bg-headerBorder'}`}>
        <span className={`absolute top-[3px] h-4 w-4 rounded-full bg-white transition-all ${on ? 'left-[21px]' : 'left-[3px]'}`} />
      </button>
    </div>
  );
}

export default function SettingsPage() {
  const [s, setS] = useState({
    name: 'Memories 9', email: 'support@memories9.in', currency: 'INR', adminName: 'Admin User',
    emailAlerts: true, push: true, digest: false, twoFactor: true, loginAlerts: false, maintenance: false,
  });
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  useEffect(() => {
    apiFetch('/api/admin/settings')
      .then((res) => {
        if (res?.settings) setS(res.settings);
      })
      .catch(() => {});
  }, []);

  const set = (k) => (v) => setS((prev) => ({ ...prev, [k]: v }));
  const text = (k, label) => (
    <label className="mb-3 block text-xs text-muted">{label}
      <input className="input mt-1" value={s[k] || ''} onChange={(e) => set(k)(e.target.value)} />
    </label>
  );

  const handleSave = async () => {
    if (saving) return;
    setSaving(true);
    setStatusMsg('');
    try {
      const res = await apiFetch('/api/admin/settings', {
        method: 'PATCH',
        body: JSON.stringify(s),
      });
      setStatusMsg(res?.note || 'Settings saved to database.');
    } catch (err) {
      setStatusMsg(err?.message || 'Unable to save settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold">System Settings</h1>
        <p className="mt-1 text-muted">General, profile, notification, security and platform configuration.</p>
      </div>
      {statusMsg && (
        <div className="mb-4 rounded-xl border border-cardBorder bg-beige px-4 py-2.5 text-xs font-medium text-ink">
          {statusMsg}
        </div>
      )}
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="card p-5">
          <h3 className="mb-4 text-base font-semibold">General and profile</h3>
          {text('name', 'Platform name')}{text('email', 'Support email')}{text('currency', 'Currency')}{text('adminName', 'Admin display name')}
          <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
            {saving ? 'Saving...' : 'Save changes'}
          </button>
        </section>
        <div className="space-y-5">
          <section className="card p-5"><h3 className="mb-2 text-base font-semibold">Notification settings</h3>
            <Toggle label="Email alerts" on={s.emailAlerts} onChange={set('emailAlerts')} />
            <Toggle label="Push notifications" on={s.push} onChange={set('push')} />
            <Toggle label="Weekly digest" on={s.digest} onChange={set('digest')} />
          </section>
          <section className="card p-5"><h3 className="mb-2 text-base font-semibold">Security and platform</h3>
            <Toggle label="Two-factor authentication" on={s.twoFactor} onChange={set('twoFactor')} />
            <Toggle label="Login alerts" on={s.loginAlerts} onChange={set('loginAlerts')} />
            <Toggle label="Maintenance mode" on={s.maintenance} onChange={set('maintenance')} />
          </section>
        </div>
      </div>
    </div>
  );
}
