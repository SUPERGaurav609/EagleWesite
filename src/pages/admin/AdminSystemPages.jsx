import { useState, useEffect } from 'react';
import { Save, CheckCircle2, Send, Camera, User, Mail, Phone, MapPin, Lock, AlertCircle } from 'lucide-react';
import { adminService } from '../../services/adminService';
import { authService } from '../../services/authService';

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
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPhoto, setSavingPhoto] = useState(false);
  const [savingPwd, setSavingPwd] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  useEffect(() => {
    authService
      .getProfile()
      .then((res) => {
        if (res?.data) setProfile(res.data);
      })
      .catch((err) => {
        setFeedback({ type: 'error', text: err?.message || 'Could not load profile from server.' });
      })
      .finally(() => setLoadingProfile(false));
  }, []);

  const showSuccess = (text) => setFeedback({ type: 'success', text });
  const showError = (text) => setFeedback({ type: 'error', text });

  const handlePhotoFile = (file) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      showError('Photo must be smaller than 5MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      if (typeof reader.result !== 'string') return;
      const base64 = reader.result;
      setProfile((p) => ({ ...p, photo: base64 }));
      setSavingPhoto(true);
      setFeedback({ type: '', text: '' });
      try {
        const res = await authService.changeProfilePhoto(base64);
        if (res?.data) setProfile(res.data);
        showSuccess('Profile photo updated & saved as Base64.');
      } catch (err) {
        showError(err?.message || 'Unable to update profile photo.');
      } finally {
        setSavingPhoto(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    setFeedback({ type: '', text: '' });
    try {
      const res = await authService.updateProfile(profile);
      if (res?.data) setProfile(res.data);
      showSuccess('Admin profile updated successfully.');
    } catch (err) {
      showError(err?.message || 'Unable to update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePwd = async (e) => {
    e.preventDefault();
    setSavingPwd(true);
    setFeedback({ type: '', text: '' });
    try {
      await authService.changePassword(pwd);
      setPwd({ currentPassword: '', newPassword: '' });
      showSuccess('Password changed successfully.');
    } catch (err) {
      showError(err?.message || 'Unable to change password.');
    } finally {
      setSavingPwd(false);
    }
  };

  const initials = (profile.name || 'AD')
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div
      className="space-y-6"
      style={{ fontFamily: "'Roboto Variable', 'Roboto', system-ui, sans-serif" }}
    >
      <div>
        <h2 className="text-2xl font-extrabold tracking-tight text-[#0F2744]">
          Admin Profile &amp; Security
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Manage your profile details, photo (saved as Base64 in MongoDB), and account password.
        </p>
      </div>

      {feedback.text && (
        <div
          className={`flex items-center gap-2 rounded-[10px] border px-4 py-3 text-xs font-semibold ${
            feedback.type === 'error'
              ? 'border-rose-200 bg-rose-50 text-rose-700'
              : 'border-emerald-200 bg-emerald-50 text-emerald-800'
          }`}
        >
          {feedback.type === 'error' ? (
            <AlertCircle className="h-4 w-4 shrink-0" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Top Profile Summary + Photo Upload Card */}
      <div className="flex flex-wrap items-center justify-between gap-6 rounded-[10px] border border-slate-200/80 border-l-4 border-l-[#0F2744] bg-white p-6 shadow-[0_8px_28px_rgba(15,39,68,0.08)]">
        <div className="flex items-center gap-5">
          <div className="relative h-20 w-20 shrink-0">
            {profile.photo ? (
              <img
                src={profile.photo}
                alt={profile.name || 'Admin'}
                className="h-20 w-20 rounded-[10px] border border-slate-200 object-cover shadow-sm"
              />
            ) : (
              <div className="flex h-20 w-20 items-center justify-center rounded-[10px] bg-gradient-to-br from-[#0F2744] to-[#1B4978] text-xl font-extrabold text-white shadow-sm">
                {initials}
              </div>
            )}
            <label
              title="Change profile photo"
              className="absolute -bottom-2 -right-2 flex h-8 w-8 cursor-pointer items-center justify-center rounded-[10px] bg-[#C8962E] text-slate-950 shadow-md transition hover:brightness-95"
            >
              <Camera className="h-4 w-4" />
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => handlePhotoFile(e.target.files?.[0])}
              />
            </label>
          </div>

          <div>
            <span className="inline-block rounded-[10px] bg-[#EDF3FA] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#1B4978]">
              {profile.role || 'Super Admin'}
            </span>
            <h3 className="mt-1 text-lg font-extrabold text-[#0F2744]">
              {loadingProfile ? 'Loading...' : profile.name || 'Admin User'}
            </h3>
            <p className="text-xs text-slate-500">{profile.email}</p>
            {profile.phone && <p className="text-xs text-slate-500">{profile.phone}</p>}
          </div>
        </div>

        <label className="inline-flex cursor-pointer items-center gap-2 rounded-[10px] border border-[#1B4978]/30 bg-[#EDF3FA] px-4 py-2.5 text-xs font-semibold text-[#0F2744] transition hover:bg-[#0F2744] hover:text-white">
          <Camera className="h-4 w-4" />
          {savingPhoto ? 'Uploading...' : 'Change Profile Photo'}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(e) => handlePhotoFile(e.target.files?.[0])}
          />
        </label>
      </div>

      {/* Edit Profile & Change Password Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        <form
          onSubmit={handleProfile}
          className="space-y-4 rounded-[10px] border border-slate-200/80 border-t-4 border-t-[#0F2744] bg-white p-6 shadow-[0_8px_28px_rgba(15,39,68,0.08)]"
        >
          <div>
            <h3 className="text-lg font-bold text-[#0F2744]">Edit Profile Details</h3>
            <p className="text-xs text-slate-500">Update your name, email, phone &amp; address.</p>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
              Full Name
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#1B4978]" />
              <input
                type="text"
                value={profile.name || ''}
                onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))}
                className="input-field pl-10"
                placeholder="Full Name"
                required
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
              Email Address
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#1B4978]" />
              <input
                type="email"
                value={profile.email || ''}
                onChange={(e) => setProfile((p) => ({ ...p, email: e.target.value }))}
                className="input-field pl-10"
                placeholder="Email"
                required
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
              Phone Number
            </label>
            <div className="relative">
              <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#1B4978]" />
              <input
                type="text"
                value={profile.phone || ''}
                onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))}
                className="input-field pl-10"
                placeholder="+91 98765 43210"
                required
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
              Address
            </label>
            <div className="relative">
              <MapPin className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-[#1B4978]" />
              <textarea
                rows={2}
                value={profile.address || ''}
                onChange={(e) => setProfile((p) => ({ ...p, address: e.target.value }))}
                className="input-field pl-10"
                placeholder="Office / Residential Address"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={savingProfile}
            className="inline-flex items-center justify-center gap-2 rounded-[10px] bg-gradient-to-r from-[#0F2744] to-[#1B4978] px-5 py-2.5 text-xs font-bold text-white shadow-[0_6px_16px_rgba(15,39,68,0.22)] transition hover:brightness-110 disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            {savingProfile ? 'Saving...' : 'Save Profile Changes'}
          </button>
        </form>

        <form
          onSubmit={handlePwd}
          className="flex flex-col justify-between space-y-4 rounded-[10px] border border-slate-200/80 border-t-4 border-t-[#1B4978] bg-white p-6 shadow-[0_8px_28px_rgba(15,39,68,0.08)]"
        >
          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-bold text-[#0F2744]">Change Password</h3>
              <p className="text-xs text-slate-500">Use a strong password with at least 6 characters.</p>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                Current Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#1B4978]" />
                <input
                  type="password"
                  value={pwd.currentPassword}
                  onChange={(e) => setPwd((p) => ({ ...p, currentPassword: e.target.value }))}
                  className="input-field pl-10"
                  placeholder="Enter current password"
                  required
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                New Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#1B4978]" />
                <input
                  type="password"
                  value={pwd.newPassword}
                  onChange={(e) => setPwd((p) => ({ ...p, newPassword: e.target.value }))}
                  className="input-field pl-10"
                  placeholder="New password (min 6 chars)"
                  required
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={savingPwd}
            className="inline-flex w-fit items-center justify-center gap-2 rounded-[10px] bg-[#C8962E] px-5 py-2.5 text-xs font-bold text-slate-950 shadow-sm transition hover:brightness-95 disabled:opacity-60"
          >
            <Lock className="h-4 w-4" />
            {savingPwd ? 'Updating...' : 'Change Password'}
          </button>
        </form>
      </div>
    </div>
  );
}
