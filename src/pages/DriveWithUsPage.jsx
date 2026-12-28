import { useState, useEffect } from 'react';
import { CarFront, Wallet, ShieldCheck, CheckCircle2 } from 'lucide-react';
import SeoHead from '../components/seo/SeoHead';
import { enquiryService } from '../services/enquiryService';
import { seoService } from '../services/seoService';
import { useSiteSettings } from '../context/SiteSettingsContext';

export default function DriveWithUsPage() {
  const { siteSettings } = useSiteSettings();
  const [seoMeta, setSeoMeta] = useState(null);
  const [form, setForm] = useState({
    name: '',
    mobile: '',
    email: '',
    city: '',
    vehicleModel: '',
    licenseNumber: '',
    experienceYears: 3,
    message: '',
  });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    seoService.getSeoMetaByRoute('/drive-with-us').then((r) => setSeoMeta(r?.data || null));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await enquiryService.createEnquiry({ ...form, type: 'driver', subject: 'Driver / Fleet Partner Application' });
      setSubmitted(true);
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
            Partner & Chauffeur Onboarding
          </span>
          <h1 className="mt-2 font-display text-3xl font-extrabold sm:text-4xl">
            Drive With {siteSettings.brandName}
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-slate-300">
            Attach your commercial Sedan, SUV, or Tempo Traveller, or apply as a verified professional chauffeur.
          </p>
        </div>
      </section>

      <section className="py-14">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div className="space-y-6">
            <h2 className="font-display text-2xl font-extrabold text-[#0F2744]">
              Why Fleet Owners & Chauffeurs Prefer Us
            </h2>
            {[
              {
                icon: Wallet,
                title: 'Weekly Transparent Payouts',
                desc: 'Direct bank settlements with zero hidden commission deductions and clear trip statements.',
              },
              {
                icon: CarFront,
                title: 'Consistent Outstation & Corporate Trips',
                desc: 'High-value multi-day tour packages, airport rosters, and corporate retainers.',
              },
              {
                icon: ShieldCheck,
                title: '24x7 Dispatch Assistance',
                desc: 'Dedicated partner support team for route guidance, FASTag reconciliation, and emergencies.',
              },
            ].map((b) => {
              const Icon = b.icon;
              return (
                <div key={b.title} className="card-surface flex gap-4 p-5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0F2744] text-[#C8962E]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-display text-base font-bold text-[#0F2744]">{b.title}</h3>
                    <p className="mt-1 text-sm text-slate-600">{b.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="card-surface p-6 sm:p-8">
            <h2 className="font-display text-xl font-bold text-[#0F2744]">Partner / Driver Application</h2>
            {submitted ? (
              <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-emerald-900">
                <CheckCircle2 className="h-8 w-8 text-emerald-600" />
                <h3 className="mt-3 font-display text-lg font-bold">Application Received!</h3>
                <p className="mt-1 text-sm">
                  Our Fleet Onboarding Team will verify your details and call you within 24 hours.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <input
                    type="text"
                    placeholder="Full Name *"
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
                    placeholder="Email (Optional)"
                    value={form.email}
                    onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                    className="input-field"
                  />
                  <input
                    type="text"
                    placeholder="Base City *"
                    value={form.city}
                    onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
                    className="input-field"
                    required
                  />
                  <input
                    type="text"
                    placeholder="Vehicle Model & Year (e.g. Crysta 2023)"
                    value={form.vehicleModel}
                    onChange={(e) => setForm((p) => ({ ...p, vehicleModel: e.target.value }))}
                    className="input-field"
                  />
                  <input
                    type="text"
                    placeholder="Commercial DL Number"
                    value={form.licenseNumber}
                    onChange={(e) => setForm((p) => ({ ...p, licenseNumber: e.target.value }))}
                    className="input-field"
                  />
                </div>
                <input
                  type="number"
                  min={0}
                  max={40}
                  placeholder="Years of Commercial Driving Experience"
                  value={form.experienceYears}
                  onChange={(e) => setForm((p) => ({ ...p, experienceYears: Number(e.target.value) }))}
                  className="input-field"
                />
                <textarea
                  rows={3}
                  placeholder="Tell us about your permit type (All-India / State) or availability..."
                  value={form.message}
                  onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
                  className="input-field"
                  required
                />
                <button type="submit" disabled={loading} className="btn-gold w-full justify-center font-bold">
                  {loading ? 'Submitting...' : 'Submit Partner Application'}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
