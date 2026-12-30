import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FileText, ShieldCheck, Calendar, Phone, Mail, ArrowRight } from 'lucide-react';
import SeoHead from '../components/seo/SeoHead';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { legalService } from '../services/legalService';

function LegalDocumentLayout({ slug, fallbackTitle, fallbackSubtitle, fallbackDescription }) {
  const { siteSettings } = useSiteSettings();
  const [page, setPage] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    legalService
      .getLegalPage(slug)
      .then((res) => setPage(res?.data || null))
      .catch(() => setPage(null))
      .finally(() => setLoading(false));
  }, [slug]);

  const title = page?.title || fallbackTitle;
  const subtitle = page?.subtitle || fallbackSubtitle;
  const updatedLabel = page?.updatedAt
    ? new Date(page.updatedAt).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : null;
  const Icon = slug === 'terms' ? FileText : ShieldCheck;

  return (
    <>
      <SeoHead
        title={`${title} | ${siteSettings.brandName}`}
        description={subtitle || fallbackDescription}
      />

      {/* Hero Header */}
      <section
        className="relative overflow-hidden bg-[#0F2744] py-14 text-white sm:py-16"
        style={{ fontFamily: "'Roboto Variable', 'Roboto', system-ui, sans-serif" }}
      >
        <div className="mx-auto max-w-[1200px] px-4 text-center sm:px-6 lg:px-8">
          <div className="mx-auto mb-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-[#C8962E]">
            <Icon className="h-3.5 w-3.5" />
            Legal &amp; Policies
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            {title}
          </h1>
          {subtitle && (
            <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-200">{subtitle}</p>
          )}
          {updatedLabel && (
            <p className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-slate-300">
              <Calendar className="h-3.5 w-3.5 text-[#C8962E]" />
              Last updated: {updatedLabel}
            </p>
          )}
        </div>
      </section>

      {/* Content Layout */}
      <section
        className="min-h-[55vh] bg-[#F8FAFC] py-12"
        style={{ fontFamily: "'Roboto Variable', 'Roboto', system-ui, sans-serif" }}
      >
        <div className="mx-auto grid max-w-[1200px] items-start gap-8 px-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_300px] lg:px-8">
          {/* Main Document Card */}
          <article className="rounded-[10px] border border-slate-200/80 border-t-4 border-t-[#0F2744] bg-white p-6 shadow-[0_6px_24px_rgba(15,39,68,0.07)] sm:p-10">
            {loading ? (
              <div className="py-16 text-center text-sm text-slate-500">
                Loading {title}...
              </div>
            ) : page?.content ? (
              <div
                className="space-y-4 text-sm leading-7 text-slate-700 [&_a]:font-semibold [&_a]:text-[#1B4978] [&_a]:underline [&_code]:rounded [&_code]:bg-slate-100 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-xs [&_code]:text-[#0F2744] [&_h2]:mt-8 [&_h2]:border-l-4 [&_h2]:border-[#C8962E] [&_h2]:pl-3 [&_h2]:text-lg [&_h2]:font-extrabold [&_h2]:text-[#0F2744] [&_h3]:mt-5 [&_h3]:text-base [&_h3]:font-bold [&_h3]:text-[#1B4978] [&_li]:my-1.5 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:text-slate-700 [&_strong]:font-bold [&_strong]:text-[#0F2744] [&_ul]:list-disc [&_ul]:pl-5"
                dangerouslySetInnerHTML={{ __html: page.content }}
              />
            ) : (
              <div className="py-12 text-center text-sm text-slate-500">
                Content for {title} will be updated shortly.
              </div>
            )}
          </article>

          {/* Sticky Sidebar */}
          <aside className="space-y-5 lg:sticky lg:top-24">
            <div className="rounded-[10px] border border-slate-200/80 bg-white p-5 shadow-[0_4px_18px_rgba(15,39,68,0.06)]">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                Legal Documents
              </h3>
              <div className="mt-3 space-y-2">
                <Link
                  to="/terms"
                  className={`flex items-center justify-between rounded-[10px] border px-3.5 py-2.5 text-xs font-bold transition ${
                    slug === 'terms'
                      ? 'border-[#0F2744] bg-[#0F2744] text-white'
                      : 'border-slate-200 bg-[#F8FAFC] text-[#0F2744] hover:border-[#1B4978]/40'
                  }`}
                >
                  <span className="inline-flex items-center gap-2">
                    <FileText className="h-4 w-4" /> Terms &amp; Conditions
                  </span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  to="/privacy"
                  className={`flex items-center justify-between rounded-[10px] border px-3.5 py-2.5 text-xs font-bold transition ${
                    slug === 'privacy'
                      ? 'border-[#0F2744] bg-[#0F2744] text-white'
                      : 'border-slate-200 bg-[#F8FAFC] text-[#0F2744] hover:border-[#1B4978]/40'
                  }`}
                >
                  <span className="inline-flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4" /> Privacy Policy
                  </span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            <div className="rounded-[10px] border border-[#0F2744]/15 bg-[#0F2744] p-5 text-white shadow-[0_6px_22px_rgba(15,39,68,0.14)]">
              <h3 className="text-sm font-extrabold text-[#C8962E]">Need Clarification?</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                Our 24×7 support team is happy to help with any booking, billing, or privacy query.
              </p>
              <div className="mt-4 space-y-2.5 text-xs">
                <a
                  href={`tel:${(siteSettings.phone || '+919876543210').replace(/\s+/g, '')}`}
                  className="flex items-center gap-2 font-semibold text-white hover:text-[#C8962E]"
                >
                  <Phone className="h-3.5 w-3.5 text-[#C8962E]" />
                  {siteSettings.phone || '+91 98765 43210'}
                </a>
                <a
                  href={`mailto:${siteSettings.email || 'bookings@eaglecabs.in'}`}
                  className="flex items-center gap-2 font-semibold text-white hover:text-[#C8962E]"
                >
                  <Mail className="h-3.5 w-3.5 text-[#C8962E]" />
                  {siteSettings.email || 'bookings@eaglecabs.in'}
                </a>
              </div>
              <Link
                to="/contact"
                className="mt-4 inline-flex w-full items-center justify-center rounded-[10px] bg-[#C8962E] px-4 py-2 text-xs font-bold text-slate-950 transition hover:bg-[#b58624]"
              >
                Contact Support
              </Link>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}

export function TermsPage() {
  return (
    <LegalDocumentLayout
      slug="terms"
      fallbackTitle="Terms & Conditions"
      fallbackSubtitle="Clear, transparent policies governing your Eagle Cabs rides, outstation bookings, and tour packages."
      fallbackDescription="Booking, cancellation, toll tax, and chauffeur terms for Eagle Cabs."
    />
  );
}

export function PrivacyPage() {
  return (
    <LegalDocumentLayout
      slug="privacy"
      fallbackTitle="Privacy Policy"
      fallbackSubtitle="How Eagle Cabs collects, protects, and responsibly uses your personal and trip information."
      fallbackDescription="How Eagle Cabs collects, stores, and protects customer booking information."
    />
  );
}
