import { useState, useEffect } from 'react';
import {
  CarFront,
  Wallet,
  ShieldCheck,
  CheckCircle2,
  User,
  Phone,
  Mail,
  MapPin,
  FileBadge,
  Clock,
  ArrowRight,
  Award,
  RotateCcw,
  Upload,
} from 'lucide-react';
import SeoHead from '../components/seo/SeoHead';
import { driverService } from '../services/driverService';
import { fleetService } from '../services/fleetService';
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
    driverImage: '',
    vehicleImage: '',
  });
  const [formError, setFormError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [bannerSlide, setBannerSlide] = useState(0);
  const [fleet, setFleet] = useState([]);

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
    seoService.getSeoMetaByRoute('/drive-with-us').then((r) => setSeoMeta(r?.data || null));
    fleetService
      .getFleet()
      .then((r) => setFleet((r?.data || []).filter((v) => v.isActive !== false)))
      .catch(() => setFleet([]));
  }, []);

  const handlePhotoUpload = (field, file) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setFormError('Photo size must be smaller than 5MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((p) => ({ ...p, [field]: reader.result }));
        setFormError('');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!form.driverImage || !form.vehicleImage) {
      setFormError('Please upload both Driver Photo and Vehicle Photo (mandatory).');
      return;
    }
    setLoading(true);
    try {
      await driverService.submitApplication(form);
      setSubmitted(true);
    } catch (err) {
      setFormError(err?.message || 'Failed to submit application. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const benefits = [
    {
      icon: Wallet,
      title: 'Weekly Transparent Payouts',
      desc: 'Direct bank settlements every week with zero hidden deductions and clear trip statements.',
    },
    {
      icon: CarFront,
      title: 'Consistent Outstation & Corporate Trips',
      desc: 'High-value multi-day tour packages, airport rosters, and corporate executive retainers.',
    },
    {
      icon: ShieldCheck,
      title: '24x7 Dispatch Assistance',
      desc: 'Dedicated partner support team for route guidance, FASTag reconciliation, and emergencies.',
    },
    {
      icon: Award,
      title: 'Zero Registration Charges',
      desc: 'Simple KYC verification and quick onboarding for commercial Sedans, SUVs & Tempo Travellers.',
    },
  ];

  const onboardingSteps = [
    { step: '01', title: 'Apply Online', desc: 'Fill the partner form with city & vehicle details.' },
    { step: '02', title: 'Document KYC', desc: 'Commercial DL, RC, Insurance & All-India/State permit.' },
    { step: '03', title: 'Quality Check', desc: 'Quick cab cleanliness & AC safety inspection.' },
    { step: '04', title: 'Start Earning', desc: 'Receive instant airport, local & outstation bookings.' },
  ];

  const eligibleVehicles = [
    'Swift Dzire / Etios (Sedan)',
    'Maruti Ertiga / Carens (MPV)',
    'Innova Crysta / Hycross (SUV)',
    'Force Urbania / Tempo Traveller (12–17 Seater)',
    'Mini Bus & Luxury Coaches (22–27 Seater)',
    'Executive Luxury Sedans (Camry / BMW / Mercedes)',
  ];

  return (
    <>
      <SeoHead
        title={seoMeta?.title || `Drive With ${siteSettings.brandName}`}
        description={seoMeta?.description}
        canonical={seoMeta?.canonical}
      />

      {/* 1. Top Header Banner (Auto-fading scenic slider like AboutPage, aligned with max-w-[1400px] navbar) */}
      <section className="relative overflow-hidden bg-[#0F2744] py-16 text-white sm:py-20">
        {heroBanners.map((src, idx) => (
          <img
            key={src}
            src={src}
            alt={siteSettings.heroBannerAlt || `Drive With ${siteSettings.brandName}`}
            className={`absolute inset-0 h-full w-full object-cover object-center transition-all duration-700 ease-in-out ${
              bannerSlide === idx ? 'scale-100 opacity-100' : 'scale-105 opacity-0'
            }`}
          />
        ))}
        <div className="absolute inset-0 bg-gradient-to-r from-[#09192D]/75 via-[#0F2744]/60 to-[#09192D]/70" />

        <div className="relative z-10 mx-auto w-full max-w-[1400px] px-4 text-center sm:px-6 lg:px-8">
          <span className="inline-block rounded-[10px] bg-[#C8962E] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-950">
            Partner &amp; Chauffeur Onboarding
          </span>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white drop-shadow-sm sm:text-4xl">
            Drive With {siteSettings.brandName}
          </h1>
          <p className="mx-auto mt-2.5 max-w-2xl text-sm text-slate-100 drop-shadow-sm">
            Attach your commercial Sedan, MPV, SUV, or Tempo Traveller, or join us as a verified
            professional chauffeur across 250+ Indian cities.
          </p>
        </div>
      </section>

      {/* 2. Two-Column Layout (aligned with max-w-[1400px] navbar) */}
      <section className="w-full bg-[#F8FAFC] py-12">
        <div className="mx-auto w-full max-w-[1400px] px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_420px] lg:items-start xl:grid-cols-[minmax(0,1fr)_450px]">
            {/* LEFT COLUMN */}
            <div className="min-w-0 space-y-6">
              {/* Main Card 1: Partner Benefits */}
              <div className="rounded-[10px] border border-slate-200/80 border-l-4 border-l-[#1B4978] bg-white p-6 shadow-[0_10px_32px_rgba(15,39,68,0.10)] sm:p-8">
                <h2 className="text-2xl font-semibold text-[#0F2744]">
                  Why Fleet Owners &amp; Chauffeurs <span className="text-[#1B4978]">Prefer Us</span>
                </h2>
                <span className="mt-2 block h-1 w-12 rounded-full bg-[#C8962E]" />

                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  {benefits.map((b) => {
                    const Icon = b.icon;
                    return (
                      <div
                        key={b.title}
                        className="flex gap-4 rounded-[10px] border border-slate-200/80 bg-[#F8FAFC] p-5 shadow-[0_4px_16px_rgba(15,39,68,0.06)] transition duration-200 hover:-translate-y-0.5 hover:border-[#1B4978]/40 hover:bg-white hover:shadow-[0_10px_24px_rgba(15,39,68,0.12)]"
                      >
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] bg-[#EDF3FA] text-[#1B4978]">
                          <Icon className="h-5 w-5" />
                        </div>
                        <div>
                          <h3 className="text-sm font-semibold text-[#0F2744]">{b.title}</h3>
                          <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{b.desc}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Main Card 2: Onboarding Steps */}
              <div className="rounded-[10px] border border-slate-200/80 bg-white p-6 shadow-[0_8px_28px_rgba(15,39,68,0.08)] sm:p-8">
                <h2 className="text-xl font-semibold text-[#0F2744]">
                  4-Step Quick <span className="text-[#1B4978]">Onboarding</span>
                </h2>
                <span className="mt-2 block h-1 w-12 rounded-full bg-[#C8962E]" />

                <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {onboardingSteps.map((s) => (
                    <div
                      key={s.step}
                      className="rounded-[10px] border border-slate-200/80 bg-[#F8FAFC] p-4 shadow-[0_4px_14px_rgba(15,39,68,0.05)]"
                    >
                      <span className="inline-block rounded-[10px] bg-[#0F2744] px-2.5 py-1 text-[11px] font-bold text-[#C8962E]">
                        Step {s.step}
                      </span>
                      <h3 className="mt-3 text-sm font-semibold text-[#0F2744]">{s.title}</h3>
                      <p className="mt-1 text-xs leading-relaxed text-slate-500">{s.desc}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Main Card 3: Eligible Vehicles & Requirements (Dynamic from /api/fleet) */}
              {fleet.length > 0 && (
              <div className="rounded-[10px] border border-slate-200/80 bg-white p-6 shadow-[0_8px_28px_rgba(15,39,68,0.08)] sm:p-8">
                <h2 className="text-xl font-semibold text-[#0F2744]">
                  Eligible <span className="text-[#1B4978]">Commercial Vehicles</span>
                </h2>
                <span className="mt-2 block h-1 w-12 rounded-full bg-[#C8962E]" />

                <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                  {fleet.map((v) => (
                    <li
                      key={v.id}
                      className="flex items-center justify-between gap-3 rounded-[10px] border border-slate-200/70 bg-[#F8FAFC] px-3.5 py-2.5 text-xs font-semibold text-slate-700"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        {v.imageUrl ? (
                          <img
                            src={v.imageUrl}
                            alt={v.title || v.name}
                            className="h-9 w-12 shrink-0 rounded bg-white object-contain border border-slate-200"
                          />
                        ) : (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#1B4978]" />
                        )}
                        <span className="truncate font-bold text-[#0F2744]">
                          {v.title || v.name}
                        </span>
                      </div>
                      <span className="shrink-0 rounded bg-[#0F2744] px-2 py-0.5 text-[9px] font-bold uppercase text-[#C8962E]">
                        {v.type || v.category || 'Cab'}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
              )}
            </div>

            {/* RIGHT STICKY APPLICATION FORM CARD */}
            <aside className="min-w-0 lg:sticky lg:top-20 lg:self-start">
              <div className="rounded-[10px] border border-slate-200/80 border-t-4 border-t-[#0F2744] bg-white p-6 shadow-[0_16px_42px_rgba(15,39,68,0.12)] sm:p-7">
                <h2 className="text-xl font-semibold text-[#0F2744]">
                  Partner / Driver <span className="text-[#1B4978]">Application</span>
                </h2>
                <span className="mt-2 block h-1 w-12 rounded-full bg-[#C8962E]" />
                <p className="mt-3 text-xs text-slate-500">
                  Submit your details and our Fleet Onboarding Team will connect within 24 hours.
                </p>

                {submitted ? (
                  <div className="mt-6 rounded-[10px] border border-emerald-200 bg-emerald-50 p-6 text-emerald-900">
                    <CheckCircle2 className="h-8 w-8 text-emerald-600" />
                    <h3 className="mt-3 text-lg font-semibold">Application Received!</h3>
                    <p className="mt-1 text-xs leading-relaxed">
                      Our Fleet Onboarding Team will verify your details and call you within 24
                      hours.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSubmitted(false);
                        setForm({
                          name: '',
                          mobile: '',
                          email: '',
                          city: '',
                          vehicleModel: '',
                          licenseNumber: '',
                          experienceYears: 3,
                          message: '',
                          driverImage: '',
                          vehicleImage: '',
                        });
                      }}
                      className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 hover:underline"
                    >
                      <RotateCcw className="h-3.5 w-3.5" /> Submit Another Application
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="min-w-0">
                        <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-600">
                          Full Name *
                        </label>
                        <div className="relative">
                          <User className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#1B4978]" />
                          <input
                            type="text"
                            placeholder="Your Name"
                            value={form.name}
                            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                            className="w-full rounded-xl border border-slate-200/90 bg-slate-50/70 py-2.5 pl-9 pr-3 text-xs text-slate-900 placeholder-slate-400 outline-none transition focus:border-[#1B4978] focus:bg-white focus:ring-2 focus:ring-[#1B4978]/15"
                            required
                          />
                        </div>
                      </div>

                      <div className="min-w-0">
                        <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-600">
                          Mobile Number *
                        </label>
                        <div className="relative">
                          <Phone className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#1B4978]" />
                          <input
                            type="tel"
                            placeholder="10 Digit Number"
                            value={form.mobile}
                            onChange={(e) => setForm((p) => ({ ...p, mobile: e.target.value }))}
                            className="w-full rounded-xl border border-slate-200/90 bg-slate-50/70 py-2.5 pl-9 pr-3 text-xs text-slate-900 placeholder-slate-400 outline-none transition focus:border-[#1B4978] focus:bg-white focus:ring-2 focus:ring-[#1B4978]/15"
                            required
                          />
                        </div>
                      </div>

                      <div className="min-w-0">
                        <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-600">
                          Email (Optional)
                        </label>
                        <div className="relative">
                          <Mail className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#1B4978]" />
                          <input
                            type="email"
                            placeholder="you@example.com"
                            value={form.email}
                            onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                            className="w-full rounded-xl border border-slate-200/90 bg-slate-50/70 py-2.5 pl-9 pr-3 text-xs text-slate-900 placeholder-slate-400 outline-none transition focus:border-[#1B4978] focus:bg-white focus:ring-2 focus:ring-[#1B4978]/15"
                          />
                        </div>
                      </div>

                      <div className="min-w-0">
                        <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-600">
                          Base City *
                        </label>
                        <div className="relative">
                          <MapPin className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#1B4978]" />
                          <input
                            type="text"
                            placeholder="e.g. Lucknow / Delhi"
                            value={form.city}
                            onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
                            className="w-full rounded-xl border border-slate-200/90 bg-slate-50/70 py-2.5 pl-9 pr-3 text-xs text-slate-900 placeholder-slate-400 outline-none transition focus:border-[#1B4978] focus:bg-white focus:ring-2 focus:ring-[#1B4978]/15"
                            required
                          />
                        </div>
                      </div>

                      <div className="min-w-0">
                        <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-600">
                          Vehicle Model &amp; Year
                        </label>
                        <div className="relative">
                          <CarFront className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#1B4978]" />
                          <input
                            type="text"
                            placeholder="e.g. Crysta 2023"
                            value={form.vehicleModel}
                            onChange={(e) =>
                              setForm((p) => ({ ...p, vehicleModel: e.target.value }))
                            }
                            className="w-full rounded-xl border border-slate-200/90 bg-slate-50/70 py-2.5 pl-9 pr-3 text-xs text-slate-900 placeholder-slate-400 outline-none transition focus:border-[#1B4978] focus:bg-white focus:ring-2 focus:ring-[#1B4978]/15"
                          />
                        </div>
                      </div>

                      <div className="min-w-0">
                        <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-600">
                          Commercial DL No.
                        </label>
                        <div className="relative">
                          <FileBadge className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#1B4978]" />
                          <input
                            type="text"
                            placeholder="DL-01-XXXX"
                            value={form.licenseNumber}
                            onChange={(e) =>
                              setForm((p) => ({ ...p, licenseNumber: e.target.value }))
                            }
                            className="w-full rounded-xl border border-slate-200/90 bg-slate-50/70 py-2.5 pl-9 pr-3 text-xs text-slate-900 placeholder-slate-400 outline-none transition focus:border-[#1B4978] focus:bg-white focus:ring-2 focus:ring-[#1B4978]/15"
                          />
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-600">
                        Commercial Driving Experience (Years)
                      </label>
                      <div className="relative">
                        <Clock className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#1B4978]" />
                        <input
                          type="number"
                          min={0}
                          max={40}
                          value={form.experienceYears}
                          onChange={(e) =>
                            setForm((p) => ({ ...p, experienceYears: Number(e.target.value) }))
                          }
                          className="w-full rounded-xl border border-slate-200/90 bg-slate-50/70 py-2.5 pl-9 pr-3 text-xs text-slate-900 outline-none transition focus:border-[#1B4978] focus:bg-white focus:ring-2 focus:ring-[#1B4978]/15"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-600">
                        Permit Type / Availability *
                      </label>
                      <textarea
                        rows={3}
                        placeholder="Tell us about your permit type (All-India / State) or availability..."
                        value={form.message}
                        onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
                        className="w-full rounded-xl border border-slate-200/90 bg-slate-50/70 px-3.5 py-2.5 text-xs text-slate-900 placeholder-slate-400 outline-none transition focus:border-[#1B4978] focus:bg-white focus:ring-2 focus:ring-[#1B4978]/15"
                        required
                      />
                    </div>

                    {/* Mandatory Photo Uploads: Driver Photo & Vehicle Photo */}
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-600">
                          Driver Photo *
                        </label>
                        <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#1B4978]/35 bg-[#EDF3FA]/60 p-2.5 text-center transition hover:border-[#0F2744] hover:bg-[#EDF3FA]">
                          {form.driverImage ? (
                            <img
                              src={form.driverImage}
                              alt="Driver preview"
                              className="h-20 w-full rounded-lg bg-white object-contain"
                            />
                          ) : (
                            <div className="py-2">
                              <Upload className="mx-auto h-4 w-4 text-[#1B4978]" />
                              <span className="mt-1 block text-[11px] font-semibold text-[#0F2744]">
                                Upload Driver Photo
                              </span>
                            </div>
                          )}
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            className="hidden"
                            onChange={(e) => handlePhotoUpload('driverImage', e.target.files?.[0])}
                          />
                        </label>
                      </div>

                      <div>
                        <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-600">
                          Vehicle Photo *
                        </label>
                        <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#1B4978]/35 bg-[#EDF3FA]/60 p-2.5 text-center transition hover:border-[#0F2744] hover:bg-[#EDF3FA]">
                          {form.vehicleImage ? (
                            <img
                              src={form.vehicleImage}
                              alt="Vehicle preview"
                              className="h-20 w-full rounded-lg bg-white object-contain"
                            />
                          ) : (
                            <div className="py-2">
                              <Upload className="mx-auto h-4 w-4 text-[#1B4978]" />
                              <span className="mt-1 block text-[11px] font-semibold text-[#0F2744]">
                                Upload Vehicle Photo
                              </span>
                            </div>
                          )}
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            className="hidden"
                            onChange={(e) => handlePhotoUpload('vehicleImage', e.target.files?.[0])}
                          />
                        </label>
                      </div>
                    </div>

                    {formError && (
                      <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
                        {formError}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={loading}
                      className="flex w-full items-center justify-center gap-2 rounded-[10px] bg-gradient-to-r from-[#0F2744] to-[#1B4978] py-3.5 text-xs font-semibold text-white shadow-[0_8px_20px_rgba(15,39,68,0.28)] transition hover:brightness-110 active:scale-[0.99]"
                    >
                      {loading ? 'Submitting Application...' : 'Submit Partner Application'}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </form>
                )}
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
