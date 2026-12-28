import { useState, useEffect } from 'react';
import { Upload, RotateCcw, Save, CheckCircle2 } from 'lucide-react';
import { useSiteSettings } from '../../context/SiteSettingsContext';
import BrandLogo from '../../components/common/BrandLogo';

/**
 * Admin -> Homepage Content & Future-Proof Editable Logo Manager
 * Supports SVG/PNG URL + FileReader file-input live preview and persists via SiteSettingsContext -> siteSettingsService.
 */
export default function AdminHomepageLogoPage() {
  const { siteSettings, updateSettings, resetSettings } = useSiteSettings();
  const [form, setForm] = useState(siteSettings);
  const [savedMsg, setSavedMsg] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(siteSettings);
  }, [siteSettings]);

  const handleFileUpload = (field, file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((prev) => ({ ...prev, [field]: reader.result }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg('');
    try {
      await updateSettings(form);
      setSavedMsg('Site Settings & Brand Logo updated across Header, Footer & Pages!');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    await resetSettings();
    setSavedMsg('Restored default EAGLE CABS logo and brand palette.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-extrabold text-[#0F2744]">
            Homepage Content & Editable Logo Settings
          </h2>
          <p className="text-xs text-slate-500">
            Update brand identity, SVG/PNG logos, favicon, palette colors, and hero banner dynamically.
          </p>
        </div>
        <button type="button" onClick={handleReset} className="btn-outline py-2 text-xs">
          <RotateCcw className="h-3.5 w-3.5" /> Reset to Defaults
        </button>
      </div>

      {/* Live Preview Strip */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="card-surface flex items-center justify-between p-5 bg-white">
          <div>
            <span className="text-[11px] font-bold uppercase text-slate-400">Light Header Preview (Dark Logo)</span>
            <div className="mt-3">
              {form.logoDarkUrl ? (
                <img
                  src={form.logoDarkUrl}
                  alt={form.logoAlt}
                  style={{ width: `${Number(form.logoWidth) || 185}px` }}
                  className="h-auto object-contain"
                />
              ) : (
                <BrandLogo variant="dark" to="" />
              )}
            </div>
          </div>
        </div>
        <div
          className="card-surface flex items-center justify-between p-5"
          style={{ backgroundColor: form.primaryColor || '#0F2744' }}
        >
          <div>
            <span className="text-[11px] font-bold uppercase text-slate-300">Dark Footer Preview (Light Logo)</span>
            <div className="mt-3">
              {form.logoLightUrl ? (
                <img
                  src={form.logoLightUrl}
                  alt={form.logoAlt}
                  style={{ width: `${Number(form.logoWidth) || 185}px` }}
                  className="h-auto object-contain"
                />
              ) : (
                <BrandLogo variant="light" to="" />
              )}
            </div>
          </div>
        </div>
      </div>

      {savedMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
          <CheckCircle2 className="h-4 w-4" />
          {savedMsg}
        </div>
      )}

      <form onSubmit={handleSave} className="card-surface space-y-6 p-6">
        {/* Brand Identity */}
        <div>
          <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#0F2744]">
            1. Brand Identity & Palette
          </h3>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-semibold">Brand Name</label>
              <input
                type="text"
                value={form.brandName}
                onChange={(e) => setForm((p) => ({ ...p, brandName: e.target.value }))}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Tagline</label>
              <input
                type="text"
                value={form.tagline}
                onChange={(e) => setForm((p) => ({ ...p, tagline: e.target.value }))}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Primary Color (Navy)</label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={form.primaryColor}
                  onChange={(e) => setForm((p) => ({ ...p, primaryColor: e.target.value }))}
                  className="h-10 w-12 rounded-lg border border-slate-200"
                />
                <input
                  type="text"
                  value={form.primaryColor}
                  onChange={(e) => setForm((p) => ({ ...p, primaryColor: e.target.value }))}
                  className="input-field"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Secondary Color (Gold/Amber)</label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={form.secondaryColor}
                  onChange={(e) => setForm((p) => ({ ...p, secondaryColor: e.target.value }))}
                  className="h-10 w-12 rounded-lg border border-slate-200"
                />
                <input
                  type="text"
                  value={form.secondaryColor}
                  onChange={(e) => setForm((p) => ({ ...p, secondaryColor: e.target.value }))}
                  className="input-field"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Editable Logo URLs + File Uploads */}
        <div className="border-t border-slate-100 pt-5">
          <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#0F2744]">
            2. Editable Logo Assets (URL or Local SVG/PNG Upload)
          </h3>
          <div className="mt-4 grid gap-5 md:grid-cols-2">
            <div className="space-y-2 rounded-2xl border border-slate-200 p-4">
              <label className="block text-xs font-bold text-[#0F2744]">Dark Logo URL (for Light Header)</label>
              <input
                type="text"
                value={form.logoDarkUrl}
                onChange={(e) => setForm((p) => ({ ...p, logoDarkUrl: e.target.value }))}
                className="input-field"
                placeholder="/logo-dark.svg or https://..."
              />
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200">
                <Upload className="h-3.5 w-3.5" /> Upload SVG/PNG File
                <input
                  type="file"
                  accept="image/svg+xml,image/png,image/jpeg,image/webp"
                  className="hidden"
                  onChange={(e) => handleFileUpload('logoDarkUrl', e.target.files?.[0])}
                />
              </label>
            </div>

            <div className="space-y-2 rounded-2xl border border-slate-200 p-4">
              <label className="block text-xs font-bold text-[#0F2744]">Light Logo URL (for Dark Footer)</label>
              <input
                type="text"
                value={form.logoLightUrl}
                onChange={(e) => setForm((p) => ({ ...p, logoLightUrl: e.target.value }))}
                className="input-field"
                placeholder="/logo-light.svg or https://..."
              />
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200">
                <Upload className="h-3.5 w-3.5" /> Upload SVG/PNG File
                <input
                  type="file"
                  accept="image/svg+xml,image/png,image/jpeg,image/webp"
                  className="hidden"
                  onChange={(e) => handleFileUpload('logoLightUrl', e.target.files?.[0])}
                />
              </label>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">Favicon URL / Upload</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={form.faviconUrl}
                  onChange={(e) => setForm((p) => ({ ...p, faviconUrl: e.target.value }))}
                  className="input-field"
                />
                <label className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-slate-200 px-3 text-xs font-semibold hover:bg-slate-50">
                  <Upload className="h-3.5 w-3.5" />
                  <input
                    type="file"
                    accept="image/svg+xml,image/png,image/x-icon"
                    className="hidden"
                    onChange={(e) => handleFileUpload('faviconUrl', e.target.files?.[0])}
                  />
                </label>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold">Logo Width (px)</label>
                <input
                  type="number"
                  min={40}
                  max={320}
                  value={form.logoWidth}
                  onChange={(e) => setForm((p) => ({ ...p, logoWidth: Number(e.target.value) }))}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Logo Alt Text</label>
                <input
                  type="text"
                  value={form.logoAlt}
                  onChange={(e) => setForm((p) => ({ ...p, logoAlt: e.target.value }))}
                  className="input-field"
                />
              </div>
              <div className="flex items-end pb-2">
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={Boolean(form.showBrandTextAlongside)}
                    onChange={(e) => setForm((p) => ({ ...p, showBrandTextAlongside: e.target.checked }))}
                    className="h-4 w-4 rounded border-slate-300"
                  />
                  Show Text Next to Emblem
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Hero & Contact */}
        <div className="border-t border-slate-100 pt-5">
          <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#0F2744]">
            3. Hero Content & Contact Details
          </h3>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold">Hero Headline</label>
              <input
                type="text"
                value={form.heroHeadline}
                onChange={(e) => setForm((p) => ({ ...p, heroHeadline: e.target.value }))}
                className="input-field"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold">Hero Subheadline</label>
              <textarea
                rows={2}
                value={form.heroSubheadline}
                onChange={(e) => setForm((p) => ({ ...p, heroSubheadline: e.target.value }))}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Hero Banner Image URL</label>
              <input
                type="text"
                value={form.heroBannerUrl}
                onChange={(e) => setForm((p) => ({ ...p, heroBannerUrl: e.target.value }))}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Hero Banner Alt Text</label>
              <input
                type="text"
                value={form.heroBannerAlt}
                onChange={(e) => setForm((p) => ({ ...p, heroBannerAlt: e.target.value }))}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Phone</label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">WhatsApp Number (digits only)</label>
              <input
                type="text"
                value={form.whatsappNumber}
                onChange={(e) => setForm((p) => ({ ...p, whatsappNumber: e.target.value }))}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Support Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Office Address</label>
              <input
                type="text"
                value={form.address}
                onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
                className="input-field"
              />
            </div>
          </div>
        </div>

        <button type="submit" disabled={saving} className="btn-gold font-bold">
          <Save className="h-4 w-4" />
          {saving ? 'Saving Settings...' : 'Save Site Settings & Logo'}
        </button>
      </form>
    </div>
  );
}
