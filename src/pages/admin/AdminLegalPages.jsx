import { useState, useEffect } from 'react';
import { FileText, ShieldCheck, Save, CheckCircle2, AlertCircle, ExternalLink } from 'lucide-react';
import { legalService } from '../../services/legalService';
import RichTextEditor from '../../components/common/RichTextEditor';

const TABS = [
  { slug: 'terms', label: 'Terms & Conditions', icon: FileText, publicUrl: '/terms' },
  { slug: 'privacy', label: 'Privacy Policy', icon: ShieldCheck, publicUrl: '/privacy' },
];

export default function AdminLegalPages() {
  const [activeSlug, setActiveSlug] = useState('terms');
  const [form, setForm] = useState({ title: '', subtitle: '', content: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  const loadPage = (slug) => {
    setLoading(true);
    setFeedback({ type: '', message: '' });
    legalService
      .getLegalPage(slug)
      .then((res) => {
        const d = res?.data;
        setForm({
          title: d?.title || (slug === 'terms' ? 'Terms & Conditions' : 'Privacy Policy'),
          subtitle: d?.subtitle || '',
          content: d?.content || '',
        });
      })
      .catch(() => {
        setForm({
          title: slug === 'terms' ? 'Terms & Conditions' : 'Privacy Policy',
          subtitle: '',
          content: '',
        });
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadPage(activeSlug);
  }, [activeSlug]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setFeedback({ type: 'error', message: 'Page title is required.' });
      return;
    }
    setSaving(true);
    setFeedback({ type: '', message: '' });
    try {
      await legalService.saveLegalPage(activeSlug, form);
      setFeedback({ type: 'success', message: `${form.title} updated successfully!` });
      setTimeout(() => setFeedback({ type: '', message: '' }), 3000);
    } catch (err) {
      setFeedback({ type: 'error', message: err?.message || 'Failed to save content.' });
    } finally {
      setSaving(false);
    }
  };

  const currentTab = TABS.find((t) => t.slug === activeSlug) || TABS[0];

  return (
    <div
      className="space-y-5"
      style={{ fontFamily: "'Roboto Variable', 'Roboto', system-ui, sans-serif" }}
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-[#0F2744]">
            Legal Pages Editor
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Edit Terms &amp; Conditions and Privacy Policy content live on your website.
          </p>
        </div>

        <a
          href={currentTab.publicUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-[10px] border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-[#0F2744] shadow-sm transition hover:border-[#1B4978] hover:bg-[#EDF3FA]"
        >
          Preview {currentTab.label} <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeSlug === tab.slug;
          return (
            <button
              key={tab.slug}
              type="button"
              onClick={() => setActiveSlug(tab.slug)}
              className={`inline-flex items-center gap-2 rounded-[10px] border px-4 py-2.5 text-xs font-bold transition ${
                active
                  ? 'border-[#0F2744] bg-[#0F2744] text-white shadow-sm'
                  : 'border-slate-200 bg-white text-[#0F2744] hover:border-[#1B4978]/40 hover:bg-[#EDF3FA]'
              }`}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Feedback Banner */}
      {feedback.message && (
        <div
          className={`flex items-center gap-2 rounded-[10px] border px-4 py-2.5 text-xs font-semibold ${
            feedback.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-rose-200 bg-rose-50 text-rose-700'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      {/* Editor Form */}
      <form
        onSubmit={handleSave}
        className="space-y-5 rounded-[10px] border border-slate-200/80 border-t-4 border-t-[#0F2744] bg-white p-6 shadow-[0_6px_22px_rgba(15,39,68,0.08)]"
      >
        {loading ? (
          <div className="py-12 text-center text-sm text-slate-500">Loading editor...</div>
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                  Page Title *
                </label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                  className="input-field !rounded-[10px]"
                  placeholder="Terms & Conditions"
                  required
                />
              </div>
              <div>
                <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                  Subtitle / Summary
                </label>
                <input
                  type="text"
                  value={form.subtitle}
                  onChange={(e) => setForm((p) => ({ ...p, subtitle: e.target.value }))}
                  className="input-field !rounded-[10px]"
                  placeholder="Short description shown in hero banner..."
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                Page Content (Rich Text Editor)
              </label>
              <RichTextEditor
                value={form.content}
                onChange={(html) => setForm((p) => ({ ...p, content: html }))}
                placeholder={`Write ${currentTab.label} content here...`}
              />
            </div>

            <div className="flex justify-end border-t border-slate-100 pt-4">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-[10px] bg-[#0F2744] px-6 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#1B4978] disabled:opacity-60"
              >
                <Save className="h-4 w-4" />
                {saving ? 'Saving...' : `Save ${currentTab.label}`}
              </button>
            </div>
          </>
        )}
      </form>
    </div>
  );
}
