import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  TrendingUp,
  MapPin,
  ShieldCheck,
  Clock,
  Award,
  HeartHandshake,
  ArrowRight,
  Target,
  Eye,
  CheckCircle2,
} from 'lucide-react';
import SeoHead from '../components/seo/SeoHead';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { seoService } from '../services/seoService';
import { routeService } from '../services/routeService';

export default function AboutPage() {
  const { siteSettings } = useSiteSettings();
  const [seoMeta, setSeoMeta] = useState(null);
  const [cities, setCities] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [bannerSlide, setBannerSlide] = useState(0);

  const aboutBanners = [
    siteSettings.heroBannerUrl || '/image.png',
    '/image%20copy.png',
    '/image%20copy%202.png',
    '/image%20copy%203.png',
  ];

  useEffect(() => {
    const t = setInterval(() => setBannerSlide((prev) => (prev + 1) % aboutBanners.length), 2000);
    return () => clearInterval(t);
  }, [aboutBanners.length]);

  useEffect(() => {
    seoService.getSeoMetaByRoute('/about').then((r) => setSeoMeta(r?.data || null));
    routeService.getDestinations(true).then((r) => setCities(r?.data || []));
    routeService.getRoutes({ active: true, popular: true }).then((r) => setRoutes(r?.data || []));
  }, []);

  const achievements = [
    { value: '8+', label: 'Years Experience' },
    { value: '15K+', label: 'Safe Trips' },
    { value: '250+', label: 'Cities Covered' },
    { value: '99.4%', label: 'On-Time Rate' },
  ];

  const pillars = [
    {
      icon: ShieldCheck,
      title: 'Safety First Protocol',
      desc: 'Police-verified chauffeurs, commercial license checks & real-time GPS tracking.',
    },
    {
      icon: Clock,
      title: 'Punctual 24x7 Pickups',
      desc: 'Automated dispatch alerts so your cab arrives ahead of airport & rail departures.',
    },
    {
      icon: Award,
      title: 'Transparent Billing',
      desc: 'Clear per-km tariffs, GST-ready tax invoices, and zero hidden surcharges.',
    },
    {
      icon: HeartHandshake,
      title: '24x7 Human Support',
      desc: 'Dedicated trip coordinators on call and WhatsApp across India.',
    },
  ];

  return (
    <>
      <SeoHead
        title={seoMeta?.title || `About ${siteSettings.brandName}`}
        description={seoMeta?.description}
        canonical={seoMeta?.canonical}
      />

      {/* 1. Top Hero Banner (Auto-fading scenic slider) */}
      <section className="relative overflow-hidden bg-[#0F2744] py-16 text-white sm:py-20">
        {aboutBanners.map((src, idx) => (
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
            {siteSettings.tagline}
          </span>
          <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-white drop-shadow-sm sm:text-4xl">
            About {siteSettings.brandName}
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-100 drop-shadow-sm">
            Trusted chauffeur-driven outstation cabs, airport transfers &amp; curated India tour packages across 250+ cities.
          </p>
        </div>
      </section>

      {/* 2. Two-Column Content + Sticky Right Brand Card */}
      <section className="w-full bg-[#F8FAFC] py-12">
        <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_420px] lg:items-start xl:grid-cols-[minmax(0,1fr)_480px]">
            {/* LEFT COLUMN */}
            <div className="min-w-0 space-y-8">
              {/* Our Story Card */}
              <div className="relative z-10 rounded-[10px] border border-slate-200/80 border-l-4 border-l-[#1B4978] bg-white p-6 shadow-[0_4px_18px_rgba(15,39,68,0.08)] sm:p-10">
                <h2 className="font-display text-2xl font-extrabold text-[#0F2744] sm:text-3xl">
                  Our Story
                </h2>
                <span className="mt-2.5 block h-1 w-12 rounded-full bg-[#C8962E]" />

                <div className="mt-6 space-y-4 text-sm leading-relaxed text-slate-600 sm:text-[15px]">
                  <p>
                    We are one of the{' '}
                    <span className="font-semibold text-[#1B4978]">
                      fastest growing online cab &amp; tour rental providers
                    </span>{' '}
                    in India, offering reliable chauffeur-driven taxi services at transparent,
                    competitive rates. At <strong>{siteSettings.brandName}</strong>, we make
                    outstation cab booking, airport transfers, and corporate travel seamless with
                    just a few clicks.
                  </p>
                  <p>
                    We provide well-trained, police-verified chauffeurs who transform every highway
                    and city ride into a calm, comfortable experience. Every vehicle is sanitized
                    and GPS-tracked before dispatch so you can sit back, relax, and travel with
                    complete peace of mind.
                  </p>
                  <p>
                    <strong>{siteSettings.brandName}</strong> ({siteSettings.tagline}) connects
                    families, solo travellers, and corporate teams across 250+ Indian cities with
                    Sedans, MPVs, SUVs, Tempo Travellers, and Luxury Coaches. Driven by{' '}
                    <span className="font-semibold text-[#1B4978]">
                      safety, punctuality, and honest pricing
                    </span>
                    , we deliver 24x7 human support and GST-ready invoices on every journey.
                  </p>
                </div>

                {/* Core Pillars */}
                <div className="mt-8 grid gap-4 border-t border-slate-100 pt-7 sm:grid-cols-2">
                  {pillars.map((p) => {
                    const Icon = p.icon;
                    return (
                      <div
                        key={p.title}
                        className="flex items-start gap-3 rounded-[10px] border border-slate-200/80 bg-[#F8FAFC] p-4 shadow-[0_3px_12px_rgba(15,39,68,0.06)] transition duration-200 hover:-translate-y-0.5 hover:border-[#1B4978]/40 hover:shadow-[0_8px_20px_rgba(15,39,68,0.12)]"
                      >
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#EDF3FA] text-[#1B4978]">
                          <Icon className="h-4 w-4" />
                        </div>
                        <div>
                          <h3 className="font-display text-sm font-bold text-[#0F2744]">
                            {p.title}
                          </h3>
                          <p className="mt-1 text-xs leading-relaxed text-slate-500">{p.desc}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Our Achievements Card */}
              <div className="rounded-[10px] border border-slate-200/80 border-t-2 border-t-[#C8962E] bg-white p-6 shadow-[0_4px_18px_rgba(15,39,68,0.08)] sm:p-8">
                <div className="flex items-center gap-2.5">
                  <TrendingUp className="h-5 w-5 text-[#1B4978]" />
                  <h2 className="font-display text-xl font-extrabold text-[#0F2744]">
                    Our Achievements
                  </h2>
                </div>

                <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
                  {achievements.map((stat) => (
                    <div
                      key={stat.label}
                      className="rounded-[10px] border border-slate-200/80 bg-[#F8FAFC] px-4 py-5 text-center shadow-[0_3px_12px_rgba(15,39,68,0.06)] transition duration-200 hover:-translate-y-0.5 hover:border-[#1B4978]/40 hover:shadow-[0_8px_20px_rgba(15,39,68,0.12)]"
                    >
                      <p className="font-display text-2xl font-semibold text-[#1B4978] sm:text-3xl">
                        {stat.value}
                      </p>
                      <p className="mt-1 text-xs font-medium text-slate-500">{stat.label}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Taxi Rental Services in Most Popular Cities */}
              <div className="rounded-[10px] border border-slate-200/80 border-t-4 border-t-[#0F2744] bg-white p-6 shadow-[0_6px_22px_rgba(15,39,68,0.08)] sm:p-8">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <h2 className="font-display text-2xl font-extrabold text-[#0F2744]">
                      Taxi Rental Services in{' '}
                      <span className="text-[#1B4978]">Most Popular Cities</span>
                    </h2>
                    <span className="mt-2.5 block h-1 w-12 rounded-full bg-[#C8962E]" />
                    <p className="mt-2 text-xs text-slate-500 sm:text-sm">
                      Select a city to view all available outstation cab routes and fixed fares.
                    </p>
                  </div>
                  {cities.length > 0 && (
                    <span className="inline-flex w-fit items-center gap-1.5 rounded-[10px] border border-[#1B4978]/20 bg-[#EDF3FA] px-3 py-1 text-xs font-bold text-[#1B4978]">
                      <MapPin className="h-3.5 w-3.5" />
                      {cities.length} Cities
                    </span>
                  )}
                </div>

                <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
                  {cities.map((c) => (
                    <Link
                      key={c.id || c._id}
                      to={`/city/${c.slug || (c.name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
                      className="group flex items-center justify-between gap-2.5 rounded-[10px] border border-slate-200/80 bg-[#F8FAFC] px-3.5 py-3 shadow-[0_2px_8px_rgba(15,39,68,0.04)] transition duration-200 hover:-translate-y-0.5 hover:border-[#1B4978]/50 hover:bg-white hover:shadow-[0_8px_20px_rgba(15,39,68,0.10)]"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-[#EDF3FA] text-[#1B4978] transition group-hover:bg-[#0F2744] group-hover:text-white">
                          <MapPin className="h-4 w-4" />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-[#0F2744] group-hover:text-[#1B4978]">
                            {c.name}
                          </p>
                          <p className="truncate text-[11px] font-medium text-slate-500">
                            {c.state || 'Outstation Cab Hub'}
                          </p>
                        </div>
                      </div>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-[#1B4978]" />
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            {/* RIGHT STICKY BRAND CARD */}
            <aside className="lg:sticky lg:top-24 lg:self-start">
              <div className="overflow-hidden rounded-[10px] border border-slate-200/80 bg-[#0F2744] shadow-[0_10px_30px_rgba(15,39,68,0.16)]">
                <div className="relative bg-white">
                  <img
                    src="/image%20copy.png"
                    alt={`${siteSettings.brandName} chauffeur fleet & tours`}
                    className="block h-auto w-full object-contain"
                  />
                </div>

                <div className="bg-gradient-to-b from-[#0F2744] to-[#09192D] px-6 py-5 text-white">
                  <span className="inline-block rounded-[10px] bg-[#1B4978] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                    {siteSettings.brandName}
                  </span>
                  <h3 className="mt-2 font-display text-lg font-extrabold leading-snug sm:text-xl">
                    Your Journey, Our Responsibility
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300">
                    {siteSettings.tagline} — Serving families &amp; corporates 24x7 across India
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2.5">
                    <Link
                      to="/fleet"
                      className="rounded-[10px] bg-white px-4 py-2 text-xs font-bold text-[#0F2744] shadow-sm transition hover:bg-slate-100"
                    >
                      Explore Fleet
                    </Link>
                    <Link
                      to="/packages"
                      className="rounded-[10px] border border-white/60 px-4 py-2 text-xs font-bold text-white transition hover:bg-white/15"
                    >
                      Tour Packages
                    </Link>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* 3. Full-Width Section: Our Mission & Vision */}
      <section className="w-full bg-white py-14">
        <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#C8962E]">
              What Drives Us
            </span>
            <h2 className="mt-1.5 font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">
              Our Mission &amp; <span className="text-[#1B4978]">Vision</span>
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Delivering safe, punctual, and honest road travel across India.
            </p>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {/* Mission Card */}
            <div className="group rounded-[10px] border border-slate-200/80 border-t-4 border-t-[#1B4978] bg-white p-6 shadow-[0_4px_18px_rgba(15,39,68,0.08)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(15,39,68,0.15)] sm:p-8">
              <div className="flex items-center gap-3.5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] bg-[#EDF3FA] text-[#1B4978] transition group-hover:bg-[#0F2744] group-hover:text-white">
                  <Target className="h-5 w-5" />
                </span>
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#C8962E]">
                    Purpose
                  </span>
                  <h3 className="font-display text-xl font-extrabold text-[#0F2744]">
                    Our Mission
                  </h3>
                </div>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-slate-600">
                To make outstation cab journeys, airport transfers, and family tours across India
                effortless, safe, and stress-free through sanitized vehicles, verified chauffeurs,
                and transparent billing.
              </p>

              <ul className="mt-5 space-y-2.5 border-t border-slate-100 pt-4 text-xs font-medium text-slate-700">
                {[
                  '100% upfront per-km & package pricing with zero hidden charges',
                  'Police-verified chauffeurs trained in highway & hill-driving safety',
                  '24x7 live dispatch monitoring & instant WhatsApp ride support',
                ].map((point) => (
                  <li key={point} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1B4978]" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Vision Card */}
            <div className="group rounded-[10px] border border-slate-200/80 border-t-4 border-t-[#C8962E] bg-white p-6 shadow-[0_4px_18px_rgba(15,39,68,0.08)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(15,39,68,0.15)] sm:p-8">
              <div className="flex items-center gap-3.5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] bg-[#FDF8EC] text-[#C8962E] transition group-hover:bg-[#C8962E] group-hover:text-slate-950">
                  <Eye className="h-5 w-5" />
                </span>
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#1B4978]">
                    Future Roadmap
                  </span>
                  <h3 className="font-display text-xl font-extrabold text-[#0F2744]">
                    Our Vision
                  </h3>
                </div>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-slate-600">
                To become India’s most trusted chauffeur-driven mobility and holiday cab partner
                across 500+ cities—setting the benchmark for punctuality, passenger comfort, and
                sustainable travel.
              </p>

              <ul className="mt-5 space-y-2.5 border-t border-slate-100 pt-4 text-xs font-medium text-slate-700">
                {[
                  'Seamless intercity & airport coverage across Tier-1, Tier-2 & Tier-3 hubs',
                  'Growing fleet of fuel-efficient Hybrid, CNG & executive EV vehicles',
                  'Empowering local fleet & driver partners with fair, timely settlements',
                ].map((point) => (
                  <li key={point} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#C8962E]" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Full-Width Bottom Section: Most Popular Routes */}
      <section className="w-full bg-[#F8FAFC] py-14">
        <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">
              Most Popular <span className="text-[#1B4978]">Routes</span>
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Explore our top-rated outstation taxi routes.
            </p>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {routes.map((rt) => (
              <Link
                key={rt.id}
                to={`/routes/${rt.slug || `${rt.origin}-to-${rt.destination}-cab`.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
                className="group flex items-center justify-between gap-3 rounded-[10px] border border-slate-200/80 bg-white px-4 py-3.5 shadow-[0_4px_18px_rgba(15,39,68,0.08)] transition duration-200 hover:-translate-y-0.5 hover:border-[#1B4978]/50 hover:shadow-[0_12px_28px_rgba(15,39,68,0.15)]"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#EDF3FA] text-[#1B4978] transition group-hover:bg-[#0F2744] group-hover:text-white">
                    <MapPin className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-[#0F2744] group-hover:text-[#1B4978]">
                      {rt.origin} to {rt.destination} Cab
                    </p>
                    <p className="truncate text-[11px] font-medium text-slate-500">
                      {rt.distanceKm} km • From ₹{Number(rt.sedanFare).toLocaleString('en-IN')}
                    </p>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-[#1B4978]" />
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
