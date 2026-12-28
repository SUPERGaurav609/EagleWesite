import { useState, useEffect } from 'react';
import { Phone, Mail, MapPin, Clock, CheckCircle2 } from 'lucide-react';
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

  useEffect(() => {
    seoService.getSeoMetaByRoute('/contact').then((r) => setSeoMeta(r?.data || null));
  }, []);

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
      <section className="bg-[#0F2744] py-14 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#C8962E]">
            24x7 Travel Desk
          </span>
          <h1 className="mt-2 font-display text-3xl font-extrabold sm:text-4xl">Contact Us</h1>
          <p className="mt-3 max-w-2xl text-sm text-slate-300">
            Have a custom multi-city itinerary, wedding fleet requirement, or corporate query? Reach us anytime.
          </p>
        </div>
      </section>

      <section className="py-14">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-3 lg:px-8">
          <div className="space-y-4">
            <div className="card-surface p-6">
              <Phone className="h-6 w-6 text-[#C8962E]" />
              <h2 className="mt-3 font-display text-base font-bold text-[#0F2744]">24x7 Booking Helpline</h2>
              <p className="mt-1 text-sm text-slate-600">{siteSettings.phone}</p>
            </div>
            <div className="card-surface p-6">
              <Mail className="h-6 w-6 text-[#C8962E]" />
              <h2 className="mt-3 font-display text-base font-bold text-[#0F2744]">Email Desk</h2>
              <p className="mt-1 text-sm text-slate-600">{siteSettings.email}</p>
            </div>
            <div className="card-surface p-6">
              <MapPin className="h-6 w-6 text-[#C8962E]" />
              <h2 className="mt-3 font-display text-base font-bold text-[#0F2744]">Head Office</h2>
              <p className="mt-1 text-sm text-slate-600">{siteSettings.address}</p>
              <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#C8962E]">
                <Clock className="h-3.5 w-3.5" /> {siteSettings.officeHours}
              </p>
            </div>
          </div>

          <div className="card-surface p-6 sm:p-8 lg:col-span-2">
            <h2 className="font-display text-xl font-bold text-[#0F2744]">Send an Enquiry</h2>
            {sent ? (
              <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-emerald-900">
                <CheckCircle2 className="h-8 w-8 text-emerald-600" />
                <h3 className="mt-2 font-display text-lg font-bold">Thank You!</h3>
                <p className="mt-1 text-sm">
                  Your message has been logged with our team. Expect a callback within 15 minutes.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <select
                    value={form.type}
                    onChange={(e) => setForm((p) => ({ ...p, type: e.target.value }))}
                    className="input-field"
                  >
                    <option value="contact">General Contact</option>
                    <option value="customer">Customer / Corporate Quote</option>
                  </select>
                  <input
                    type="text"
                    placeholder="Your Full Name *"
                    value={form.name}
                    onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                    className="input-field"
                    required
                  />
                  <input
                    type="tel"
                    placeholder="Mobile Number *"
                    value={form.mobile}
                    onChange={(e) => setForm((p) => ({ ...p, mobile: e.target.value }))}
                    className="input-field"
                    required
                  />
                  <input
                    type="email"
                    placeholder="Email Address"
                    value={form.email}
                    onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                    className="input-field"
                  />
                  <input
                    type="text"
                    placeholder="City"
                    value={form.city}
                    onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
                    className="input-field"
                  />
                  <input
                    type="text"
                    placeholder="Subject"
                    value={form.subject}
                    onChange={(e) => setForm((p) => ({ ...p, subject: e.target.value }))}
                    className="input-field"
                  />
                </div>
                <textarea
                  rows={4}
                  placeholder="How can we help with your trip? *"
                  value={form.message}
                  onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
                  className="input-field"
                  required
                />
                <button type="submit" disabled={loading} className="btn-primary">
                  {loading ? 'Sending...' : 'Send Enquiry'}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
