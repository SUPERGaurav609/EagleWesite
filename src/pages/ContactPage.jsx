import { useState, useEffect } from 'react';
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  CheckCircle2,
  MessageCircle,
  Send,
  ExternalLink,
} from 'lucide-react';
import SeoHead from '../components/seo/SeoHead';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { enquiryService } from '../services/enquiryService';
import { seoService } from '../services/seoService';

export default function ContactPage() {
  const { siteSettings } = useSiteSettings();
  const [seoMeta, setSeoMeta] = useState(null);
  const [form, setForm] = useState({
    type: 'contact',
    name: '',
    mobile: '',
    email: '',
    city: '',
    subject: '',
    message: '',
  });
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [bannerSlide, setBannerSlide] = useState(0);

  const heroBanners = [
    siteSettings.heroBannerUrl || '/image.png',
    '/image%20copy.png',
    '/image%20copy%202.png',
    '/image%20copy%203.png',
  ];

  useEffect(() => {
    const t = setInterval(() => setBannerSlide((prev) => (prev + 1) % heroBanners.length), 2000);
    return () => clearInterval(t);
  }, [heroBanners.length]);

  useEffect(() => {
    seoService.getSeoMetaByRoute('/contact').then((r) => setSeoMeta(r?.data || null));
  }, []);

  const telHref = `tel:${(siteSettings.phone || '+919876543210').replace(/\s+/g, '')}`;
  const waDigits = (siteSettings.whatsappNumber || '919876543210').replace(/\D/g, '');
  const waHref = `https://wa.me/${waDigits}?text=${encodeURIComponent(
    `Hi ${siteSettings.brandName}, I would like to enquire about a cab / tour package.`
  )}`;
  const mapAddress =
    siteSettings.address || 'Connaught Place, New Delhi, Delhi 110001, India';
  const mapEmbedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(
    mapAddress
  )}&t=m&z=15&ie=UTF8&iwloc=B&output=embed`;
  const mapDirectionsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    mapAddress
  )}`;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await enquiryService.createEnquiry(form);
      setSent(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <SeoHead title={seoMeta?.title} description={seoMeta?.description} canonical={seoMeta?.canonical} />
      {/* Top Hero Banner (Auto-fading scenic slider matching AboutPage) */}
      <section className="relative overflow-hidden bg-[#0F2744] py-16 text-white sm:py-20">
        {heroBanners.map((src, idx) => (
          <img
            key={src}
            src={src}
            alt={siteSettings.heroBannerAlt}
            className={`absolute inset-0 h-full w-full object-cover object-center transition-all duration-700 ease-in-out ${
              bannerSlide === idx ? 'scale-100 opacity-100' : 'scale-105 opacity-0'
            }`}
          />
        ))}
        <div className="absolute inset-0 bg-gradient-to-r from-[#09192D]/70 via-[#0F2744]/55 to-[#09192D]/65" />

        <div className="relative z-10 mx-auto max-w-[1400px] px-4 text-center sm:px-6 lg:px-8">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#C8962E]">
            24x7 Travel Desk
          </span>
          <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-white drop-shadow-sm sm:text-4xl">
            Contact Us
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-100 drop-shadow-sm">
            Have a custom multi-city itinerary, wedding fleet requirement, or corporate query? Reach us anytime.
          </p>
        </div>
      </section>

      {/* SECTION 1: Quick Contact Info Cards */}
      <section className="w-full bg-[#F8FAFC] py-12">
        <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <a
              href={telHref}
              className="group rounded-[10px] border border-slate-200/80 border-t-4 border-t-[#1B4978] bg-white p-6 shadow-[0_4px_18px_rgba(15,39,68,0.08)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(15,39,68,0.15)]"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-[#EDF3FA] text-[#1B4978] transition group-hover:bg-[#0F2744] group-hover:text-white">
                <Phone className="h-5 w-5" />
              </span>
              <h2 className="mt-4 font-display text-base font-bold text-[#0F2744]">
                24x7 Booking Helpline
              </h2>
              <p className="mt-1 text-sm font-semibold text-[#1B4978]">{siteSettings.phone}</p>
              <p className="mt-1 text-xs text-slate-500">Instant cab &amp; outstation support</p>
            </a>

            <a
              href={`mailto:${siteSettings.email}`}
              className="group rounded-[10px] border border-slate-200/80 border-t-4 border-t-[#C8962E] bg-white p-6 shadow-[0_4px_18px_rgba(15,39,68,0.08)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(15,39,68,0.15)]"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-[#FDF8EC] text-[#C8962E] transition group-hover:bg-[#C8962E] group-hover:text-slate-950">
                <Mail className="h-5 w-5" />
              </span>
              <h2 className="mt-4 font-display text-base font-bold text-[#0F2744]">Email Desk</h2>
              <p className="mt-1 break-all text-sm font-semibold text-[#1B4978]">
                {siteSettings.email}
              </p>
              <p className="mt-1 text-xs text-slate-500">Corporate quotes &amp; GST invoices</p>
            </a>

            <div className="group rounded-[10px] border border-slate-200/80 border-t-4 border-t-[#1B4978] bg-white p-6 shadow-[0_4px_18px_rgba(15,39,68,0.08)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(15,39,68,0.15)]">
              <span className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-[#EDF3FA] text-[#1B4978] transition group-hover:bg-[#0F2744] group-hover:text-white">
                <MapPin className="h-5 w-5" />
              </span>
              <h2 className="mt-4 font-display text-base font-bold text-[#0F2744]">Head Office</h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">{siteSettings.address}</p>
            </div>

            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="group rounded-[10px] border border-slate-200/80 border-t-4 border-t-[#22C55E] bg-white p-6 shadow-[0_4px_18px_rgba(15,39,68,0.08)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(15,39,68,0.15)]"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-emerald-50 text-[#16A34A] transition group-hover:bg-[#22C55E] group-hover:text-white">
                <MessageCircle className="h-5 w-5" />
              </span>
              <h2 className="mt-4 font-display text-base font-bold text-[#0F2744]">
                WhatsApp &amp; Dispatch
              </h2>
              <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-[#16A34A]">
                <Clock className="h-3.5 w-3.5" /> {siteSettings.officeHours}
              </p>
              <p className="mt-1 text-xs text-slate-500">Tap to chat instantly on WhatsApp</p>
            </a>
          </div>
        </div>
      </section>

      {/* SECTION 2: Contact Form + Interactive Google Map with Marker */}
      <section className="w-full bg-white py-14">
        <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-stretch">
            {/* Left: Send an Enquiry Form */}
            <div className="rounded-[10px] border border-slate-200/80 border-t-4 border-t-[#1B4978] bg-white p-6 shadow-[0_4px_18px_rgba(15,39,68,0.08)] sm:p-8 lg:col-span-7">
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#C8962E]">
                Quick Response Desk
              </span>
              <h2 className="mt-1 font-display text-2xl font-extrabold text-[#0F2744]">
                Send an Enquiry
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Share your trip requirements and our travel coordinator will call you back within 15 minutes.
              </p>

              {sent ? (
                <div className="mt-6 rounded-[10px] border border-emerald-200 bg-emerald-50 p-6 text-emerald-900">
                  <CheckCircle2 className="h-8 w-8 text-emerald-600" />
                  <h3 className="mt-2 font-display text-lg font-bold">Thank You!</h3>
                  <p className="mt-1 text-sm">
                    Your message has been logged with our team. Expect a callback within 15 minutes.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSent(false);
                      setForm({
                        type: 'contact',
                        name: '',
                        mobile: '',
                        email: '',
                        city: '',
                        subject: '',
                        message: '',
                      });
                    }}
                    className="mt-4 rounded-[10px] bg-[#0F2744] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#1B4978]"
                  >
                    Send Another Enquiry
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Enquiry Type
                      </label>
                      <select
                        value={form.type}
                        onChange={(e) => setForm((p) => ({ ...p, type: e.target.value }))}
                        className="input-field rounded-[10px]"
                      >
                        <option value="contact">General Contact</option>
                        <option value="customer">Customer / Corporate Quote</option>
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        placeholder="Your Full Name"
                        value={form.name}
                        onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                        className="input-field rounded-[10px]"
                        required
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Mobile Number *
                      </label>
                      <input
                        type="tel"
                        placeholder="+91 98765 43210"
                        value={form.mobile}
                        onChange={(e) => setForm((p) => ({ ...p, mobile: e.target.value }))}
                        className="input-field rounded-[10px]"
                        required
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Email Address
                      </label>
                      <input
                        type="email"
                        placeholder="you@example.com"
                        value={form.email}
                        onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                        className="input-field rounded-[10px]"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Pickup / Base City
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. New Delhi"
                        value={form.city}
                        onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
                        className="input-field rounded-[10px]"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Subject
                      </label>
                      <input
                        type="text"
                        placeholder="Outstation / Wedding / Corporate"
                        value={form.subject}
                        onChange={(e) => setForm((p) => ({ ...p, subject: e.target.value }))}
                        className="input-field rounded-[10px]"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      Trip Details / Message *
                    </label>
                    <textarea
                      rows={4}
                      placeholder="How can we help with your trip? *"
                      value={form.message}
                      onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
                      className="input-field rounded-[10px]"
                      required
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="btn-primary rounded-[10px] px-6 py-3"
                  >
                    <Send className="h-4 w-4 text-[#C8962E]" />
                    {loading ? 'Sending...' : 'Send Enquiry'}
                  </button>
                </form>
              )}
            </div>

            {/* Right: Google Map with Location Marker */}
            <div className="flex flex-col overflow-hidden rounded-[10px] border border-slate-200/80 border-t-4 border-t-[#C8962E] bg-white shadow-[0_4px_18px_rgba(15,39,68,0.08)] lg:col-span-5">
              <div className="border-b border-slate-100 px-6 py-5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#1B4978]">
                      Locate Us
                    </span>
                    <h2 className="mt-1 font-display text-xl font-extrabold text-[#0F2744]">
                      Head Office Map
                    </h2>
                  </div>
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[#FDF8EC] text-[#C8962E]">
                    <MapPin className="h-5 w-5" />
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-500">{mapAddress}</p>
              </div>

              <div className="relative min-h-[340px] flex-1 bg-slate-100">
                <iframe
                  title={`${siteSettings.brandName} Head Office Location Map`}
                  src={mapEmbedUrl}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                  className="h-full min-h-[340px] w-full border-0"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-[#F8FAFC] px-5 py-3.5">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F2744]">
                  <MapPin className="h-3.5 w-3.5 text-rose-600" />
                  {siteSettings.brandName} Marker Pinned
                </span>
                <a
                  href={mapDirectionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-[10px] bg-[#0F2744] px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-[#1B4978]"
                >
                  Get Directions <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
