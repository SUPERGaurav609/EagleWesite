import { useState, useEffect } from 'react';
import { Save, CheckCircle2, SearchCheck, Send } from 'lucide-react';
import { seoService } from '../../services/seoService';
import { adminService } from '../../services/adminService';
import { authService } from '../../services/authService';
import { runImageAltAudit } from '../../utils/seoUtils';

export function AdminSeoPage() {
  const [records, setRecords] = useState([]);
  const [selected, setSelected] = useState(null);
  const [savedMsg, setSavedMsg] = useState('');
  const [altAudit, setAltAudit] = useState(null);
  const [sitemapPreview, setSitemapPreview] = useState('');

  useEffect(() => {
    seoService.getAllSeoMeta().then((r) => {
      const list = r?.data || [];
      setRecords(list);
      if (list.length) setSelected(list[0]);
    });
    setAltAudit(runImageAltAudit());
    setSitemapPreview(seoService.generateSitemapXml());
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!selected) return;
    await seoService.saveSeoMeta(selected);
    setSavedMsg(`Saved SEO metadata for ${selected.routePath}`);
    const res = await seoService.getAllSeoMeta();
    setRecords(res?.data || []);
    setTimeout(() => setSavedMsg(''), 2500);
  };

  return (
    <div className="space-y-6">
      <h2 className="font-display text-xl font-extrabold text-[#0F2744]">SEO Content, Sitemap & Image Alt Audit</h2>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card-surface p-4 space-y-2">
          <h3 className="text-xs font-bold uppercase text-slate-500">Routes</h3>
          {records.map((r) => (
            <button
              key={r.routePath}
              type="button"
              onClick={() => setSelected(r)}
              className={`w-full rounded-xl px-3.5 py-2.5 text-left text-xs font-bold ${
                selected?.routePath === r.routePath ? 'bg-[#0F2744] text-white' : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {r.routePath}
            </button>
          ))}
        </div>

        <form onSubmit={handleSave} className="card-surface space-y-4 p-6 lg:col-span-2">
          {selected && (
            <>
              <div className="flex items-center justify-between">
                <h3 className="font-display text-base font-bold text-[#0F2744]">
                  Editing Route: <code>{selected.routePath}</code>
                </h3>
                {savedMsg && <span className="text-xs font-bold text-emerald-700">{savedMsg}</span>}
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Meta Title</label>
                <input
                  type="text"
                  value={selected.title || ''}
                  onChange={(e) => setSelected((p) => ({ ...p, title: e.target.value }))}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Meta Description</label>
                <textarea
                  rows={2}
                  value={selected.description || ''}
                  onChange={(e) => setSelected((p) => ({ ...p, description: e.target.value }))}
                  className="input-field"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold">Canonical URL</label>
                  <input
                    type="text"
                    value={selected.canonical || ''}
                    onChange={(e) => setSelected((p) => ({ ...p, canonical: e.target.value }))}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Robots Directive</label>
                  <input
                    type="text"
                    value={selected.robots || 'index, follow'}
                    onChange={(e) => setSelected((p) => ({ ...p, robots: e.target.value }))}
                    className="input-field"
                  />
                </div>
              </div>
              <button type="submit" className="btn-gold font-bold">
                <Save className="h-4 w-4" /> Save Route SEO
              </button>
            </>
          )}
        </form>
      </div>

      {/* Image Alt Audit + Sitemap XML Stub */}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="card-surface p-5">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-sm font-bold text-[#0F2744]">DOM Image Alt-Text Audit</h3>
            <button
              type="button"
              onClick={() => setAltAudit(runImageAltAudit())}
              className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-3 py-1 text-xs font-bold"
            >
              <SearchCheck className="h-3.5 w-3.5" /> Re-scan
            </button>
          </div>
          {altAudit && (
            <p className="mt-3 text-xs text-slate-600">
              Scanned <strong>{altAudit.total}</strong> images in view • Missing alt tags:{' '}
              <strong className={altAudit.missing === 0 ? 'text-emerald-700' : 'text-rose-600'}>
                {altAudit.missing}
              </strong>
            </p>
          )}
        </div>

        <div className="card-surface p-5">
          <h3 className="font-display text-sm font-bold text-[#0F2744]">Sitemap.xml Generator Output</h3>
          <pre className="mt-3 max-h-40 overflow-auto rounded-xl bg-slate-900 p-3 text-[10px] text-emerald-300">
            {sitemapPreview}
          </pre>
        </div>
      </div>
    </div>
  );
}

export function AdminNotificationsPage() {
  const [logs, setLogs] = useState([]);
  const [testForm, setTestForm] = useState({ channel: 'WhatsApp', recipient: '+91 98765 43210', summary: '' });

  const load = () => adminService.getNotificationLogs().then((r) => setLogs(r?.data || []));
  useEffect(() => { load(); }, []);

  const handleDispatchTest = async (e) => {
    e.preventDefault();
    await adminService.appendNotificationLog({
      ...testForm,
      template: 'MANUAL_TEST_DISPATCH',
      status: 'simulated_sent',
    });
    setTestForm((p) => ({ ...p, summary: '' }));
    load();
  };

  return (
    <div className="space-y-6">
      <h2 className="font-display text-xl font-extrabold text-[#0F2744]">Notifications & WhatsApp / Email Hooks</h2>
      <form onSubmit={handleDispatchTest} className="card-surface grid gap-3 p-5 sm:grid-cols-4">
        <select value={testForm.channel} onChange={(e) => setTestForm((p) => ({ ...p, channel: e.target.value }))} className="input-field">
          <option value="WhatsApp">WhatsApp</option>
          <option value="Email">Email</option>
          <option value="SMS">SMS</option>
        </select>
        <input type="text" placeholder="Recipient *" value={testForm.recipient} onChange={(e) => setTestForm((p) => ({ ...p, recipient: e.target.value }))} className="input-field" required />
        <input type="text" placeholder="Test Message Summary *" value={testForm.summary} onChange={(e) => setTestForm((p) => ({ ...p, summary: e.target.value }))} className="input-field" required />
        <button type="submit" className="btn-gold justify-center font-bold"><Send className="h-4 w-4" /> Queue Hook</button>
      </form>

      <div className="card-surface overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 text-slate-500">
            <tr>
              <th className="px-4 py-3">Channel</th>
              <th className="px-4 py-3">Recipient</th>
              <th className="px-4 py-3">Template</th>
              <th className="px-4 py-3">Summary</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {logs.map((l) => (
              <tr key={l.id}>
                <td className="px-4 py-3 font-bold text-[#0F2744]">{l.channel}</td>
                <td className="px-4 py-3">{l.recipient}</td>
                <td className="px-4 py-3 font-mono text-[11px]">{l.template}</td>
                <td className="px-4 py-3">{l.summary}</td>
                <td className="px-4 py-3">
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold uppercase text-emerald-800">
                    {l.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function AdminProfilePage() {
  const [profile, setProfile] = useState(authService.getCurrentUser());
  const [pwd, setPwd] = useState({ currentPassword: '', newPassword: '' });
  const [msg, setMsg] = useState('');

  const handleProfile = async (e) => {
    e.preventDefault();
    await authService.updateProfile(profile);
    setMsg('Admin profile updated.');
  };

  const handlePwd = async (e) => {
    e.preventDefault();
    try {
      await authService.changePassword(pwd);
      setPwd({ currentPassword: '', newPassword: '' });
      setMsg('Password updated successfully.');
    } catch (err) {
      setMsg(err?.message || 'Unable to change password.');
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="font-display text-xl font-extrabold text-[#0F2744]">Admin Profile & Change Password</h2>
      {msg && (
        <div className="flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-800">
          <CheckCircle2 className="h-4 w-4" /> {msg}
        </div>
      )}
      <div className="grid gap-6 md:grid-cols-2">
        <form onSubmit={handleProfile} className="card-surface space-y-4 p-6">
          <h3 className="font-display text-base font-bold text-[#0F2744]">Profile Details</h3>
          <input type="text" value={profile.name} onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))} className="input-field" placeholder="Full Name" />
          <input type="email" value={profile.email} onChange={(e) => setProfile((p) => ({ ...p, email: e.target.value }))} className="input-field" placeholder="Email" />
          <input type="text" value={profile.phone} onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))} className="input-field" placeholder="Phone" />
          <button type="submit" className="btn-primary">Update Profile</button>
        </form>

        <form onSubmit={handlePwd} className="card-surface space-y-4 p-6">
          <h3 className="font-display text-base font-bold text-[#0F2744]">Change Password</h3>
          <input type="password" value={pwd.currentPassword} onChange={(e) => setPwd((p) => ({ ...p, currentPassword: e.target.value }))} className="input-field" placeholder="Current Password" required />
          <input type="password" value={pwd.newPassword} onChange={(e) => setPwd((p) => ({ ...p, newPassword: e.target.value }))} className="input-field" placeholder="New Password (min 6 chars)" required />
          <button type="submit" className="btn-gold font-bold">Change Password</button>
        </form>
      </div>
    </div>
  );
}
