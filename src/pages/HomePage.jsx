import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Car,
  Navigation,
  MapPin,
  Plane,
  Bus,
  Compass,
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Star,
  Briefcase,
  Sparkles,
  ShieldCheck,
  Phone,
  MessageCircle,
  Award,
} from 'lucide-react';
import SeoHead from '../components/seo/SeoHead';
import BookingWidget from '../components/booking/BookingWidget';
import TestimonialsSection from '../components/home/TestimonialsSection';
import FleetCard from '../components/fleet/FleetCard';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { MOCK_SERVICES, MOCK_FAQS } from '../data/mockData';
import { fleetService } from '../services/fleetService';
import { packageService } from '../services/packageService';
import { routeService } from '../services/routeService';
import { galleryService } from '../services/galleryService';
import { seoService } from '../services/seoService';
import { adminService } from '../services/adminService';
import { faqService } from '../services/faqService';
import { buildLocalBusinessJsonLd, buildFaqPageJsonLd } from '../utils/seoUtils';

const SERVICE_ICONS = {
  Car,
  Navigation,
  MapPin,
  Plane,
  Bus,
  Compass,
  Briefcase,
  Sparkles,
};

const SERVICE_TAB_MAP = {
  'cab-service': 'local_taxi',
  'taxi-service': 'local_taxi',
  'outstation-cab': 'outstation',
  'airport-transfer': 'airport',
  'tempo-traveller': 'outstation',
  'tour-packages': 'packages',
  'corporate-cab-rental': 'local_taxi',
  'wedding-event-fleet': 'outstation',
};

export default function HomePage() {
  const { siteSettings } = useSiteSettings();
  const [fleet, setFleet] = useState([]);
  const [packages, setPackages] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [cities, setCities] = useState([]);
  const [gallery, setGallery] = useState([]);
  const [faqs, setFaqs] = useState([]);
  const [seoMeta, setSeoMeta] = useState(null);
  const [openFaq, setOpenFaq] = useState(0);
  const [prefillRoute, setPrefillRoute] = useState(null);
  const [externalServiceType, setExternalServiceType] = useState('');

  // Hero slider state (loaded strictly from /api/banners?placement=hero&active=true)
  const [heroSlide, setHeroSlide] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);
  const [apiHeroBanners, setApiHeroBanners] = useState([]);
  const [heroLoading, setHeroLoading] = useState(true);

  const heroSlides = apiHeroBanners.map((b) => ({
    id: b.id,
    src: b.imageUrl,
    alt: b.imageAlt || b.title,
  }));

  useEffect(() => {
    if (heroSlide >= heroSlides.length) setHeroSlide(0);
  }, [heroSlide, heroSlides.length]);

  useEffect(() => {
    if (heroPaused || heroSlides.length <= 1) return undefined;
    const timer = setInterval(() => {
      setHeroSlide((prev) => (prev + 1) % heroSlides.length);
    }, 2000);
    return () => clearInterval(timer);
  }, [heroPaused, heroSlides.length]);

  useEffect(() => {
    fleetService.getFleet().then((r) => setFleet((r?.data || []).filter((f) => f.isActive !== false)));
    packageService
      .getPackages()
      .then((r) => setPackages((r?.data || []).filter((p) => p.isActive !== false)))
      .catch(() => setPackages([]));
    routeService.getRoutes({ active: true, popular: true }).then((r) => setRoutes(r?.data || []));
    routeService.getDestinations(true).then((r) => setCities(r?.data || []));
    galleryService
      .getGallery()
      .then((r) => setGallery(r?.data || []))
      .catch(() => setGallery([]));
    faqService
      .getFaqs(true)
      .then((r) => setFaqs(r?.data || []))
      .catch(() => setFaqs([]));
    seoService.getSeoMetaByRoute('/').then((r) => setSeoMeta(r?.data || null));
    setHeroLoading(true);
    adminService
      .getBanners({ placement: 'hero', active: true })
      .then((r) => setApiHeroBanners(r?.data || []))
      .catch(() => setApiHeroBanners([]))
      .finally(() => setHeroLoading(false));
  }, []);

  const faqList = faqs.length > 0 ? faqs : MOCK_FAQS;

  const jsonLdSchemas = [
    buildLocalBusinessJsonLd(siteSettings),
    buildFaqPageJsonLd(faqList),
  ];

  const scrollToBooking = () => {
    const el = document.getElementById('booking-widget');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const loopPackages = packages.length ? [...packages, ...packages] : [];
  const loopFleet = fleet.length ? [...fleet, ...fleet] : [];
  const latestGallery = gallery.slice(0, 10);
  const loopGallery = latestGallery.length ? [...latestGallery, ...latestGallery] : [];

  return (
    <>
      <SeoHead
        title={seoMeta?.title}
        description={seoMeta?.description}
        canonical={seoMeta?.canonical}
        robots={seoMeta?.robots}
        ogTitle={seoMeta?.ogTitle}
        ogDescription={seoMeta?.ogDescription}
        ogImage={seoMeta?.ogImage}
        jsonLd={jsonLdSchemas}
      />

      {/* TWO-COLUMN SPLIT LAYOUT: Left Scrollable Content + Right Sticky/Fixed Booking Card */}
      <div
        id="top"
        className="w-full bg-[#F8FAFC]"
        style={{ fontFamily: "'Roboto Variable', 'Roboto', system-ui, sans-serif" }}
      >
        <div className="w-full pb-10 pt-0 lg:pr-6">
          <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_370px] lg:items-start lg:gap-6 xl:grid-cols-[minmax(0,1fr)_390px]">
            {/* LEFT SCROLLABLE COLUMN */}
            <div className="min-w-0 space-y-12">
              {/* 1. HERO BANNER FADE SLIDER (Hidden automatically when no active hero banners) */}
              {heroLoading ? (
                <section className="relative h-[240px] w-full overflow-hidden rounded-none bg-[#0F2744] shadow-[0_14px_40px_rgba(15,39,68,0.12)] sm:h-[360px] lg:h-[460px] xl:h-[680px]">
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#0F2744] via-[#1B4978] to-[#0F2744]">
                    <div className="h-9 w-9 animate-spin rounded-full border-2 border-white/25 border-t-[#C8962E]" />
                  </div>
                </section>
              ) : heroSlides.length > 0 ? (
                <section
                  className="group relative h-[240px] w-full overflow-hidden rounded-none bg-[#0F2744] shadow-[0_14px_40px_rgba(15,39,68,0.12)] sm:h-[360px] lg:h-[460px] xl:h-[680px]"
                  onMouseEnter={() => setHeroPaused(true)}
                  onMouseLeave={() => setHeroPaused(false)}
                >
                  {heroSlides.map((slide, idx) => (
                    <div
                      key={slide.id || idx}
                      className={`absolute inset-0 h-full w-full transition-all duration-700 ease-in-out ${
                        heroSlide === idx
                          ? 'z-10 scale-100 opacity-100'
                          : 'pointer-events-none z-0 scale-[1.02] opacity-0'
                      }`}
                    >
                      <img
                        src={slide.src}
                        alt={slide.alt}
                        className="h-full w-full object-cover object-center"
                      />
                    </div>
                  ))}

                  {/* Prev / Next Arrows */}
                  {heroSlides.length > 1 && (
                    <>
                      <button
                        type="button"
                        aria-label="Previous hero slide"
                        onClick={() =>
                          setHeroSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length)
                        }
                        className="absolute left-3 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-slate-950/45 text-white opacity-80 backdrop-blur-sm transition hover:bg-[#0F2744] hover:opacity-100 sm:opacity-0 sm:group-hover:opacity-100"
                      >
                        <ChevronLeft className="h-5 w-5" />
                      </button>
                      <button
                        type="button"
                        aria-label="Next hero slide"
                        onClick={() => setHeroSlide((prev) => (prev + 1) % heroSlides.length)}
                        className="absolute right-3 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-slate-950/45 text-white opacity-80 backdrop-blur-sm transition hover:bg-[#0F2744] hover:opacity-100 sm:opacity-0 sm:group-hover:opacity-100"
                      >
                        <ChevronRight className="h-5 w-5" />
                      </button>
                    </>
                  )}
                </section>
              ) : null}

              <div
                className={`space-y-12 px-4 sm:px-6 lg:pl-6 lg:pr-0 ${
                  !heroLoading && heroSlides.length === 0 ? 'pt-8' : ''
                }`}
              >

              {/* 2. SERVICES SECTION (4-column grid matching screenshot) */}
              <section style={{ fontFamily: "'Roboto Variable', 'Roboto', system-ui, sans-serif" }}>
                <div className="text-center">
                  <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                    Premier <span className="text-[#1B4978]">Cab & Taxi Service</span>
                  </h1>
                  <p className="mt-2 text-sm font-normal text-slate-500">
                    Comprehensive Travel Solutions by {siteSettings.brandName}
                  </p>
                </div>

                <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  {MOCK_SERVICES.map((srv) => {
                    const Icon = SERVICE_ICONS[srv.icon] || Car;
                    return (
                      <button
                        key={srv.id}
                        type="button"
                        onClick={() => {
                          setExternalServiceType(SERVICE_TAB_MAP[srv.slug] || 'outstation');
                          scrollToBooking();
                        }}
                        className="group flex flex-col justify-between rounded-[10px] border border-slate-200/80 bg-white p-5 text-left shadow-[0_6px_22px_rgba(15,39,68,0.10)] transition duration-200 hover:-translate-y-0.5 hover:border-[#1B4978]/40 hover:shadow-[0_14px_32px_rgba(15,39,68,0.16)]"
                      >
                        <div>
                          <div className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-[#EDF3FA] text-[#1B4978] transition group-hover:bg-[#0F2744] group-hover:text-white">
                            <Icon className="h-5 w-5" />
                          </div>
                          <h3 className="mt-4 text-[15px] font-bold tracking-tight text-slate-900">
                            {srv.title}
                          </h3>
                          <p className="mt-2 text-xs font-normal leading-relaxed text-slate-500">
                            {srv.description}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* 3. TRENDING TOUR PACKAGES (Smooth continuous auto-scrolling cards, 5px radius & shadow) */}
              <section>
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                  <div>
                    <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                      Trending <span className="text-[#1B4978]">Tour Packages</span>
                    </h2>
                    <p className="mt-1.5 text-sm text-slate-500">
                      Curated Holiday &amp; Outstation Packages by {siteSettings.brandName}
                    </p>
                  </div>
                  <Link
                    to="/packages"
                    className="inline-flex w-fit items-center gap-2 rounded-[10px] border border-slate-800 bg-white px-5 py-2 text-xs font-semibold text-slate-900 shadow-sm transition hover:bg-slate-900 hover:text-white"
                  >
                    View All <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                <div className="mt-7 w-full overflow-hidden py-3">
                  <div className="animate-marquee-packages flex w-max hover:[animation-play-state:paused]">
                    {loopPackages.map((pkg, idx) => (
                      <div
                        key={`${pkg.id}-${idx}`}
                        className="w-[290px] shrink-0 pr-5 sm:w-[320px]"
                      >
                        <div className="group flex h-full flex-col justify-between rounded-[10px] border border-slate-200/80 bg-white p-3.5 shadow-[0_6px_22px_rgba(15,39,68,0.10)] transition duration-200 hover:-translate-y-0.5 hover:border-[#1B4978]/40 hover:shadow-[0_14px_32px_rgba(15,39,68,0.16)]">
                          <div>
                            <div className="relative h-44 overflow-hidden rounded-[10px] bg-slate-100">
                              <img
                                src={pkg.imageUrl}
                                alt={pkg.imageAlt}
                                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                              />
                              <span className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-[10px] bg-white/95 px-2.5 py-1 text-[10px] font-bold text-slate-800 shadow-sm">
                                <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                                Best Seller
                              </span>
                            </div>

                            <div className="px-1 pt-3.5">
                              <h3 className="line-clamp-1 text-base font-semibold text-[#0F2744] group-hover:text-[#1B4978]">
                                {pkg.title}
                              </h3>
                              <div className="mt-1.5 flex flex-wrap items-center gap-3 text-[11px] font-medium text-slate-500">
                                <span className="inline-flex items-center gap-1 text-[#1B4978]">
                                  <Clock className="h-3 w-3" /> {pkg.duration}
                                </span>
                                <span className="inline-flex items-center gap-1">
                                  <MapPin className="h-3 w-3 text-[#1B4978]" /> {pkg.destination}
                                </span>
                              </div>
                              <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-500">
                                {pkg.summary}
                              </p>
                            </div>
                          </div>

                          <div className="mt-4 flex items-center justify-between border-t border-slate-100 px-1 pt-3">
                            <div>
                              <span className="block text-[10px] text-slate-400">Starting From</span>
                              <span className="text-base font-bold text-[#1B4978]">
                                ₹{pkg.startingPackagePrice.toLocaleString('en-IN')}
                              </span>
                            </div>
                            <Link
                              to={`/packages/${pkg.slug}`}
                              className="rounded-[10px] bg-gradient-to-r from-[#0F2744] to-[#1B4978] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:brightness-110"
                            >
                              Book Now
                            </Link>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              {/* 4. ABOUT SNAPSHOT (Main Card, 5px radius & shadow) */}
              <section className="rounded-[10px] border border-slate-200/80 border-l-4 border-l-[#1B4978] bg-white p-6 shadow-[0_10px_32px_rgba(15,39,68,0.10)] sm:p-8">
                <div className="grid items-center gap-8 md:grid-cols-2">
                  <div className="relative overflow-hidden rounded-[10px] bg-slate-100 shadow-[0_10px_28px_rgba(15,39,68,0.14)]">
                    <img
                      src="/image.png"
                      alt={`${siteSettings.brandName} executive fleet and family tour`}
                      className="h-72 w-full object-cover object-center sm:h-80"
                    />
                  </div>

                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#1B4978]">
                      ABOUT {siteSettings.brandName}
                    </p>
                    <h2 className="mt-1.5 text-2xl font-extrabold leading-snug tracking-tight text-slate-900 sm:text-3xl">
                      Best Cab &amp; Taxi Service with{' '}
                      <span className="text-[#1B4978]">{siteSettings.brandName}</span>
                    </h2>
                    <span className="mt-2.5 block h-1 w-12 rounded-full bg-[#C8962E]" />

                    <p className="mt-4 text-sm leading-relaxed text-slate-600">
                      At <strong>{siteSettings.brandName}</strong>, we take pride in delivering
                      sanitized, GPS-tracked cabs and punctual chauffeurs across 250+ Indian cities.
                      Every ride is backed by transparent billing and GST-ready invoices.
                    </p>
                    <p className="mt-3 text-sm leading-relaxed text-slate-600">
                      Whether you require a quick <strong>Airport Transfer</strong>, an{' '}
                      <strong>Outstation Cab</strong> for long-distance journeys, a luxury{' '}
                      <strong>Tempo Traveller</strong> for family trips, or curated{' '}
                      <strong>Tour Packages</strong>, we ensure 24/7 support and zero hidden charges.
                    </p>
                    <div className="mt-6 flex flex-wrap gap-3">
                      <Link
                        to="/about"
                        className="inline-flex items-center gap-2 rounded-[10px] bg-gradient-to-r from-[#0F2744] to-[#1B4978] px-6 py-2.5 text-xs font-semibold text-white shadow-[0_6px_16px_rgba(15,39,68,0.22)] transition hover:brightness-110"
                      >
                        Know More <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                      <Link
                        to="/drive-with-us"
                        className="inline-flex items-center gap-2 rounded-[10px] border border-slate-300 bg-white px-5 py-2.5 text-xs font-semibold text-[#0F2744] transition hover:border-[#1B4978] hover:bg-slate-50"
                      >
                        Drive With Us
                      </Link>
                    </div>
                  </div>
                </div>
              </section>

              {/* 5. OUR FLEET & TEMPO TRAVELLER COLLECTION (Reusable FleetPage Card Component + Auto-Scroll) */}
              <section>
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                  <div>
                    <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                      Our Fleet &amp; <span className="text-[#1B4978]">Tempo Traveller Collection</span>
                    </h2>
                    <p className="mt-1.5 text-sm text-slate-500">
                      Experience luxury, comfort, and safety with our top-rated cars &amp; Tempo
                      Travellers for Outstation Cabs and Airport Transfers.
                    </p>
                  </div>
                  <Link
                    to="/fleet"
                    className="inline-flex w-fit items-center gap-2 rounded-[10px] border border-slate-800 bg-white px-5 py-2 text-xs font-semibold text-slate-900 shadow-sm transition hover:bg-slate-900 hover:text-white"
                  >
                    View All <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                <div className="mt-7 w-full overflow-hidden py-3">
                  <div className="animate-marquee-fleet flex w-max hover:[animation-play-state:paused]">
                    {loopFleet.map((item, idx) => (
                      <div
                        key={`${item.id}-${idx}`}
                        className="w-[310px] shrink-0 pr-5 sm:w-[340px]"
                      >
                        <FleetCard item={item} />
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              {/* 6. OUR TRAVEL GALLERY (Latest Images Auto-Scrolling from API; hidden when empty) */}
              {latestGallery.length > 0 && (
              <section>
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                  <div>
                    <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                      Our <span className="text-[#1B4978]">Travel Gallery</span>
                    </h2>
                    <p className="mt-1.5 text-sm text-slate-500">
                      Capturing memories of premium journeys across India ({latestGallery.length} latest moments).
                    </p>
                  </div>
                  <Link
                    to="/gallery"
                    className="inline-flex w-fit items-center gap-2 rounded-[10px] border border-slate-800 bg-white px-5 py-2 text-xs font-semibold text-slate-900 shadow-sm transition hover:bg-slate-900 hover:text-white"
                  >
                    View All <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                <div className="mt-7 w-full overflow-hidden py-3">
                  <div className="animate-marquee-gallery flex w-max hover:[animation-play-state:paused]">
                    {loopGallery.map((g, idx) => (
                      <div
                        key={`${g.id}-${idx}`}
                        className="w-[270px] shrink-0 pr-5 sm:w-[300px]"
                      >
                        <Link
                          to="/gallery"
                          className="group relative block h-48 overflow-hidden rounded-[10px] border border-slate-200/80 bg-slate-100 shadow-[0_6px_22px_rgba(15,39,68,0.10)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_32px_rgba(15,39,68,0.16)]"
                        >
                          <img
                            src={g.image}
                            alt={g.title}
                            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                          />
                          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-3 text-white">
                            <p className="line-clamp-1 text-xs font-semibold">{g.title}</p>
                            {g.description && (
                              <p className="mt-0.5 line-clamp-1 text-[11px] text-white/80">
                                {g.description}
                              </p>
                            )}
                          </div>
                        </Link>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
              )}
              </div>
            </div>

            {/* RIGHT FIXED/STICKY BOOKING FORM */}
            <aside className="min-w-0 px-4 pt-4 sm:px-6 lg:sticky lg:top-20 lg:self-start lg:px-0 lg:pt-4">
              <BookingWidget
                variant="sidebar"
                prefillRoute={prefillRoute}
                externalServiceType={externalServiceType}
              />
            </aside>
          </div>
        </div>
      </div>

      {/* FULL-WIDTH BOTTOM SECTIONS (Full-width Main Cards, 5px radius & shadow) */}
      <section
        className="w-full bg-[#F8FAFC] pb-12 pt-6"
        style={{ fontFamily: "'Roboto Variable', 'Roboto', system-ui, sans-serif" }}
      >
        <div className="w-full space-y-7 px-4 sm:px-6 lg:px-6">
          {/* ROW: POPULAR CITIES WE SERVE + FREQUENTLY ASKED QUESTIONS SIDE-BY-SIDE */}
          <div className={`grid gap-6 ${cities.length > 0 ? 'lg:grid-cols-2 lg:items-stretch' : ''}`}>
            {/* MAIN CARD 1: POPULAR CITIES WE SERVE */}
            {cities.length > 0 && (
              <div className="flex flex-col rounded-[10px] border border-slate-200/80 border-t-4 border-t-[#1B4978] bg-white p-6 shadow-[0_10px_32px_rgba(15,39,68,0.10)] sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                      Popular Cities <span className="text-[#1B4978]">We Serve</span>
                    </h3>
                    <span className="mt-2 block h-1 w-12 rounded-full bg-[#C8962E]" />
                  </div>
                  <Link
                    to="/routes"
                    className="rounded-[10px] border border-[#1B4978]/30 bg-[#EDF3FA] px-4 py-2 text-xs font-semibold text-[#0F2744] transition hover:bg-[#0F2744] hover:text-white"
                  >
                    View Tariffs &amp; Routes →
                  </Link>
                </div>

                <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  {cities.map((c) => (
                    <Link
                      key={c.id}
                      to={`/city/${c.slug || (c.name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
                      className="rounded-[10px] border border-slate-200/80 bg-[#F8FAFC] p-3.5 shadow-[0_4px_14px_rgba(15,39,68,0.06)] transition duration-200 hover:-translate-y-0.5 hover:border-[#1B4978]/40 hover:bg-white hover:shadow-[0_10px_24px_rgba(15,39,68,0.12)]"
                    >
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="truncate text-sm font-semibold text-slate-900">{c.name}</span>
                        <span className="shrink-0 text-[11px] font-semibold text-[#1B4978]">
                          {c.cabsAvailable}
                        </span>
                      </div>
                      <p className="mt-1 line-clamp-1 text-[11px] text-slate-500">{c.tagline}</p>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* MAIN CARD 2: FREQUENTLY ASKED QUESTIONS */}
            <div className="flex flex-col rounded-[10px] border border-slate-200/80 border-t-4 border-t-[#0F2744] bg-white p-6 shadow-[0_10px_32px_rgba(15,39,68,0.10)] sm:p-8">
              <div>
                <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                  Frequently Asked <span className="text-[#1B4978]">Questions</span>
                </h2>
                <span className="mt-2 block h-1 w-12 rounded-full bg-[#C8962E]" />
                <p className="mt-2 text-sm text-slate-500">
                  Quick answers to common cab booking &amp; billing questions.
                </p>
              </div>

              <div className="mt-6 space-y-3">
                {faqList.map((item, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div
                      key={item.id || item.q}
                      className="overflow-hidden rounded-[10px] border border-slate-200/80 bg-[#F8FAFC] shadow-[0_3px_12px_rgba(15,39,68,0.05)]"
                    >
                      <button
                        type="button"
                        onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                        className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left transition hover:bg-white"
                      >
                        <span className="text-sm font-semibold text-slate-900 sm:text-base">
                          {item.q}
                        </span>
                        <ChevronDown
                          className={`h-5 w-5 shrink-0 text-[#1B4978] transition ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <div className="border-t border-slate-200/70 bg-white px-5 pb-5 pt-3 text-sm leading-relaxed text-slate-600">
                          {item.a}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* ROW: MOST POPULAR ROUTES + WHY BOOK WITH US SIDE-BY-SIDE (Directly above Reviews) */}
          <div className="grid gap-6 lg:grid-cols-2 lg:items-stretch">
            {/* LEFT CARD: MOST POPULAR ROUTES */}
            <div className="flex flex-col rounded-[10px] border border-slate-200/80 border-t-4 border-t-[#0F2744] bg-white p-6 shadow-[0_10px_32px_rgba(15,39,68,0.10)] sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                    Most Popular <span className="text-[#1B4978]">Routes</span>
                  </h2>
                  <span className="mt-2 block h-1 w-12 rounded-full bg-[#C8962E]" />
                  <p className="mt-2 text-sm text-slate-500">
                    Explore our top-rated outstation taxi routes.
                  </p>
                </div>
                <Link
                  to="/routes"
                  className="rounded-[10px] border border-[#1B4978]/30 bg-[#EDF3FA] px-4 py-2 text-xs font-semibold text-[#0F2744] transition hover:bg-[#0F2744] hover:text-white"
                >
                  View All →
                </Link>
              </div>

              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {routes.map((rt) => (
                  <Link
                    key={rt.id}
                    to={`/routes/${rt.slug || `${rt.origin}-to-${rt.destination}-cab`.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
                    className="group flex items-center justify-between gap-3 rounded-[10px] border border-slate-200/80 bg-[#F8FAFC] px-3.5 py-3 text-left shadow-[0_4px_14px_rgba(15,39,68,0.06)] transition duration-200 hover:-translate-y-0.5 hover:border-[#1B4978]/50 hover:bg-white hover:shadow-[0_10px_24px_rgba(15,39,68,0.12)]"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#EDF3FA] text-[#1B4978] transition group-hover:bg-[#0F2744] group-hover:text-[#C8962E]">
                        <MapPin className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-[#0F2744] group-hover:text-[#1B4978] sm:text-sm">
                          {rt.origin} to {rt.destination} Cab
                        </p>
                        <p className="truncate text-[11px] text-slate-500">
                          {rt.distanceKm} km{rt.estimatedDuration ? ` • ${rt.estimatedDuration}` : ''}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      {rt.sedanFare > 0 && (
                        <span className="text-xs font-extrabold text-[#1B4978]">
                          ₹{Number(rt.sedanFare).toLocaleString('en-IN')}
                        </span>
                      )}
                      <ArrowRight className="h-3.5 w-3.5 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-[#0F2744]" />
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            {/* RIGHT CARD: WHY BOOK WITH EAGLE CABS */}
            <div className="flex flex-col justify-between rounded-[10px] border border-slate-200/80 border-t-4 border-t-[#1B4978] bg-white p-6 shadow-[0_10px_32px_rgba(15,39,68,0.10)] sm:p-8">
              <div>
                <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                  Why Book With <span className="text-[#1B4978]">{siteSettings.brandName}</span>
                </h2>
                <span className="mt-2 block h-1 w-12 rounded-full bg-[#C8962E]" />
                <p className="mt-2 text-sm text-slate-500">
                  Trusted safety standards, fixed tariffs, and 24x7 support on every ride.
                </p>

                <div className="mt-6 grid gap-3.5 sm:grid-cols-2">
                  {[
                    {
                      icon: ShieldCheck,
                      title: 'Verified Chauffeurs',
                      desc: 'Police-verified, uniformed & highway-experienced drivers.',
                    },
                    {
                      icon: Award,
                      title: 'Zero Hidden Charges',
                      desc: 'Upfront per-km pricing with clear toll & GST breakdown.',
                    },
                    {
                      icon: Clock,
                      title: '24x7 Dispatch Support',
                      desc: 'Human support desk on call & WhatsApp day and night.',
                    },
                    {
                      icon: Car,
                      title: 'Sanitized AC Fleet',
                      desc: 'GPS-tracked Sedans, SUVs & Tempo Travellers inspected daily.',
                    },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <div
                        key={item.title}
                        className="flex items-start gap-3 rounded-[10px] border border-slate-200/80 bg-[#F8FAFC] p-3.5 shadow-[0_4px_14px_rgba(15,39,68,0.06)] transition duration-200 hover:-translate-y-0.5 hover:border-[#1B4978]/40 hover:bg-white hover:shadow-[0_10px_24px_rgba(15,39,68,0.12)]"
                      >
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#EDF3FA] text-[#1B4978]">
                          <Icon className="h-4 w-4" />
                        </span>
                        <div>
                          <h3 className="text-xs font-bold text-[#0F2744] sm:text-sm">{item.title}</h3>
                          <p className="mt-0.5 text-[11px] leading-relaxed text-slate-500">{item.desc}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-5">
                <a
                  href={`tel:${(siteSettings.phone || '+919876543210').replace(/\s+/g, '')}`}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-[10px] bg-gradient-to-r from-[#0F2744] to-[#1B4978] px-4 py-2.5 text-xs font-semibold text-white shadow-[0_6px_16px_rgba(15,39,68,0.22)] transition hover:brightness-110"
                >
                  <Phone className="h-3.5 w-3.5" />
                  Call {siteSettings.phone}
                </a>
                <a
                  href={`https://wa.me/${(siteSettings.whatsappNumber || '919876543210').replace(/\D/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-[10px] bg-[#22C55E] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#16A34A]"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  Chat on WhatsApp
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 9. WHY PEOPLE LOVE US (Full-width auto-scrolling testimonials right above Footer) */}
      <TestimonialsSection />
    </>
  );
}
