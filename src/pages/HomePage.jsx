import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Car,
  Navigation,
  MapPin,
  Plane,
  Bus,
  Compass,
  ShieldCheck,
  Clock,
  Award,
  CheckCircle2,
  ArrowRight,
  ChevronDown,
  Users,
  Briefcase,
  Sparkles,
} from 'lucide-react';
import SeoHead from '../components/seo/SeoHead';
import BookingWidget from '../components/booking/BookingWidget';
import TestimonialsSection from '../components/home/TestimonialsSection';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { VEHICLE_CATEGORIES } from '../constants/schemas';
import {
  MOCK_SERVICES,
  MOCK_FAQS,
} from '../data/mockData';
import { fleetService } from '../services/fleetService';
import { packageService } from '../services/packageService';
import { routeService } from '../services/routeService';
import { galleryService } from '../services/galleryService';
import { adminService } from '../services/adminService';
import { seoService } from '../services/seoService';
import {
  buildLocalBusinessJsonLd,
  buildFaqPageJsonLd,
} from '../utils/seoUtils';

const SERVICE_ICONS = {
  Car,
  Navigation,
  MapPin,
  Plane,
  Bus,
  Compass,
};

export default function HomePage() {
  const { siteSettings } = useSiteSettings();
  const [fleet, setFleet] = useState([]);
  const [activeCategory, setActiveCategory] = useState('ALL');
  const [packages, setPackages] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [cities, setCities] = useState([]);
  const [gallery, setGallery] = useState([]);
  const [promoBanners, setPromoBanners] = useState([]);
  const [seoMeta, setSeoMeta] = useState(null);
  const [openFaq, setOpenFaq] = useState(0);
  const [prefillRoute, setPrefillRoute] = useState(null);

  useEffect(() => {
    fleetService.getFleet().then((r) => setFleet((r?.data || []).filter((f) => f.isActive !== false)));
    packageService.getPackages(true).then((r) => setPackages(r?.data || []));
    routeService.getRoutes().then((r) => setRoutes((r?.data || []).filter((rt) => rt.isPopular)));
    routeService.getDestinations().then((r) => setCities(r?.data || []));
    galleryService.getGallery().then((r) => setGallery((r?.data || []).slice(0, 6)));
    adminService.getBanners().then((r) => setPromoBanners((r?.data || []).filter((b) => b.isActive)));
    seoService.getSeoMetaByRoute('/').then((r) => setSeoMeta(r?.data || null));
  }, []);

  const filteredFleet =
    activeCategory === 'ALL' ? fleet : fleet.filter((f) => f.category === activeCategory);

  const jsonLdSchemas = [
    buildLocalBusinessJsonLd(siteSettings),
    buildFaqPageJsonLd(MOCK_FAQS),
  ];

  const scrollToBooking = () => {
    const el = document.getElementById('booking-widget');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const activePromo = promoBanners.find((b) => b.placement === 'promo') || promoBanners[0];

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

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-[#0F2744] pb-20 pt-14 text-white lg:pb-24 lg:pt-20">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-25"
          style={{ backgroundImage: `url(${siteSettings.heroBannerUrl})` }}
          role="img"
          aria-label={siteSettings.heroBannerAlt}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0F2744]/85 via-[#0F2744]/80 to-[#09192D]" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#C8962E]/40 bg-[#C8962E]/15 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-[#DFB04C]">
              <Sparkles className="h-3.5 w-3.5" />
              {siteSettings.brandName} • {siteSettings.tagline}
            </span>
            <h1 className="mt-5 font-display text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl">
              {siteSettings.heroHeadline}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-200 sm:text-lg">
              {siteSettings.heroSubheadline}
            </p>

            <div className="mt-7 flex flex-wrap gap-3.5">
              <button type="button" onClick={scrollToBooking} className="btn-gold px-6 py-3.5 font-bold">
                Book Now
                <ArrowRight className="h-4 w-4" />
              </button>
              <Link
                to="/fleet"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20"
              >
                Explore Fleet
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap gap-6 text-xs font-medium text-slate-300 sm:text-sm">
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[#C8962E]" /> Verified Chauffeurs
              </span>
              <span className="inline-flex items-center gap-2">
                <Clock className="h-4 w-4 text-[#C8962E]" /> 24x7 Punctual Pickup
              </span>
              <span className="inline-flex items-center gap-2">
                <Award className="h-4 w-4 text-[#C8962E]" /> Zero Hidden Charges
              </span>
            </div>
          </div>

          {/* Multi-tab Booking Widget */}
          <div className="mt-10">
            <BookingWidget prefillRoute={prefillRoute} />
          </div>
        </div>
      </section>

      {/* Services 3x2 Grid */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#C8962E]">
              Our Core Services
            </span>
            <h2 className="mt-2 font-display text-3xl font-extrabold text-[#0F2744]">
              Every Journey Covered With Precision
            </h2>
            <p className="mx-auto mt-2 max-w-2xl text-sm text-slate-600">
              From quick airport drops to multi-day Himalayan holidays, choose a service tailored to your itinerary.
            </p>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {MOCK_SERVICES.map((srv) => {
              const Icon = SERVICE_ICONS[srv.icon] || Car;
              return (
                <div
                  key={srv.id}
                  className="card-surface group flex flex-col justify-between p-6 transition hover:-translate-y-1 hover:border-[#C8962E]/50"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0F2744] text-[#C8962E] transition group-hover:bg-[#C8962E] group-hover:text-[#0F2744]">
                        <Icon className="h-6 w-6" />
                      </div>
                      <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-[#A97B1E]">
                        Starts {srv.startingPrice}
                      </span>
                    </div>
                    <h3 className="mt-5 font-display text-xl font-bold text-[#0F2744]">{srv.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">{srv.description}</p>
                  </div>
                  <div className="mt-5 pt-3">
                    <button
                      type="button"
                      onClick={scrollToBooking}
                      className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0F2744] group-hover:text-[#C8962E]"
                    >
                      Book {srv.title} <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Trending Tour Packages */}
      <section className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#C8962E]">
                Curated Holidays
              </span>
              <h2 className="mt-2 font-display text-3xl font-extrabold text-[#0F2744]">
                Trending Tour Packages
              </h2>
            </div>
            <Link to="/packages" className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0F2744] hover:text-[#C8962E]">
              View All Packages <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {packages.map((pkg) => (
              <div key={pkg.id} className="card-surface flex flex-col overflow-hidden">
                <div className="relative h-52 overflow-hidden">
                  <img
                    src={pkg.imageUrl}
                    alt={pkg.imageAlt}
                    className="h-full w-full object-cover transition duration-500 hover:scale-105"
                  />
                  {pkg.discountPercent > 0 && (
                    <span className="absolute left-3 top-3 rounded-full bg-[#C8962E] px-3 py-1 text-xs font-extrabold text-slate-950">
                      {pkg.discountPercent}% OFF
                    </span>
                  )}
                  <span className="absolute bottom-3 left-3 rounded-lg bg-[#0F2744]/90 px-3 py-1 text-xs font-semibold text-white">
                    {pkg.duration}
                  </span>
                </div>
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <p className="text-xs font-semibold text-[#C8962E]">{pkg.destination}</p>
                    <h3 className="mt-1 font-display text-xl font-bold text-[#0F2744]">{pkg.title}</h3>
                    <p className="mt-2 line-clamp-2 text-sm text-slate-600">{pkg.summary}</p>
                  </div>
                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                    <div>
                      <span className="text-xs text-slate-500">Cab Package From</span>
                      <p className="font-display text-lg font-extrabold text-[#0F2744]">
                        ₹{pkg.startingPackagePrice.toLocaleString('en-IN')}
                      </p>
                    </div>
                    <Link to={`/packages/${pkg.slug}`} className="btn-primary py-2.5 text-xs">
                      View Details
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About Us Snapshot */}
      <section className="py-16">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl shadow-elevated">
            <img
              src="https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1000&q=80"
              alt="EAGLE CABS executive fleet ready for chauffeur service"
              className="h-80 w-full object-cover sm:h-[420px]"
            />
            <div className="absolute bottom-5 left-5 right-5 rounded-2xl bg-[#0F2744]/90 p-5 text-white backdrop-blur">
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <p className="font-display text-2xl font-extrabold text-[#C8962E]">250+</p>
                  <p className="text-xs text-slate-300">Cities Served</p>
                </div>
                <div>
                  <p className="font-display text-2xl font-extrabold text-[#C8962E]">15K+</p>
                  <p className="text-xs text-slate-300">Safe Trips</p>
                </div>
                <div>
                  <p className="font-display text-2xl font-extrabold text-[#C8962E]">99.4%</p>
                  <p className="text-xs text-slate-300">On-Time Rate</p>
                </div>
              </div>
            </div>
          </div>

          <div>
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#C8962E]">
              About {siteSettings.brandName}
            </span>
            <h2 className="mt-2 font-display text-3xl font-extrabold text-[#0F2744]">
              Built on Safety, Punctuality & Honest Pricing
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
              Whether you need an early-morning airport drop, an executive sedan for corporate roadshows,
              or a 17-seater Maharaja Tempo Traveller for a family pilgrimage, {siteSettings.brandName} delivers
              well-maintained vehicles and courteous, police-verified chauffeurs.
            </p>
            <ul className="mt-6 space-y-3 text-sm text-slate-700">
              {[
                'Sanitized vehicles inspected before every dispatch',
                'Live GPS tracking & instant WhatsApp driver details',
                'Clear billing with GST invoices for business travellers',
                '24x7 human support desk — never stuck with a bot',
              ].map((pt) => (
                <li key={pt} className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-[#C8962E]" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
            <div className="mt-7 flex gap-3">
              <Link to="/about" className="btn-primary">
                More About Us
              </Link>
              <Link to="/drive-with-us" className="btn-outline">
                Drive With Us
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Fleet & Pricing */}
      <section className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#C8962E]">
                Fleet & Transparent Tariffs
              </span>
              <h2 className="mt-2 font-display text-3xl font-extrabold text-[#0F2744]">
                Choose Your Ideal Ride
              </h2>
            </div>
            <Link to="/fleet" className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0F2744] hover:text-[#C8962E]">
              Full Fleet & Tariff Sheet <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {/* Category Filter Tabs */}
          <div className="mt-6 flex flex-wrap gap-2">
            {['ALL', ...VEHICLE_CATEGORIES].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                  activeCategory === cat
                    ? 'bg-[#0F2744] text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredFleet.slice(0, 6).map((item) => (
              <div key={item.id} className="card-surface flex flex-col overflow-hidden">
                <div className="relative h-48 overflow-hidden bg-slate-100">
                  <img
                    src={item.imageUrl}
                    alt={item.imageAlt}
                    className="h-full w-full object-cover transition duration-300 hover:scale-105"
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-[#0F2744] px-3 py-1 text-[11px] font-bold text-[#C8962E]">
                    {item.category}
                  </span>
                </div>
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-display text-lg font-bold text-[#0F2744]">{item.name}</h3>
                      <span className="font-display text-base font-extrabold text-[#C8962E]">
                        ₹{item.ratePerKm}/km
                      </span>
                    </div>
                    <div className="mt-3 flex items-center gap-4 text-xs text-slate-600">
                      <span className="inline-flex items-center gap-1">
                        <Users className="h-3.5 w-3.5 text-[#C8962E]" /> {item.seats} Seats
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Briefcase className="h-3.5 w-3.5 text-[#C8962E]" /> {item.luggageCapacity} Bags
                      </span>
                      <span>{item.ac ? 'AC' : 'Non-AC'}</span>
                    </div>
                  </div>
                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs">
                    <span className="text-slate-500">8Hr/80Km: ₹{item.local8Hr80KmRate}</span>
                    <Link to={`/fleet/${item.slug}`} className="font-bold text-[#0F2744] hover:text-[#C8962E]">
                      Specs & Book →
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Promo Banner */}
      {activePromo && (
        <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl bg-[#0F2744] p-8 text-white shadow-elevated sm:p-12">
            <img
              src={activePromo.imageUrl}
              alt={activePromo.imageAlt}
              className="absolute inset-0 h-full w-full object-cover opacity-20"
            />
            <div className="relative flex flex-col justify-between gap-6 md:flex-row md:items-center">
              <div className="max-w-xl">
                <span className="rounded-full bg-[#C8962E] px-3 py-1 text-xs font-extrabold text-slate-950">
                  LIMITED OFFER
                </span>
                <h2 className="mt-3 font-display text-2xl font-extrabold sm:text-3xl">
                  {activePromo.title}
                </h2>
                <p className="mt-2 text-sm text-slate-200">{activePromo.subtitle}</p>
              </div>
              <Link to={activePromo.ctaLink || '/packages'} className="btn-gold shrink-0 px-6 py-3.5 font-bold">
                {activePromo.ctaText || 'Claim Offer'}
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Popular Cities & Most Popular Routes */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-2">
            {/* Popular Cities */}
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#C8962E]">
                Pan-India Presence
              </span>
              <h2 className="mt-2 font-display text-2xl font-extrabold text-[#0F2744]">
                Popular Cities We Serve
              </h2>
              <div className="mt-6 grid grid-cols-2 gap-3.5">
                {cities.map((c) => (
                  <div key={c.id} className="card-surface p-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-display text-base font-bold text-[#0F2744]">{c.name}</h3>
                      <span className="text-[11px] font-bold text-[#C8962E]">{c.cabsAvailable}</span>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">{c.tagline}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Most Popular Routes */}
            <div>
              <div className="flex items-end justify-between">
                <div>
                  <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#C8962E]">
                    Intercity Specials
                  </span>
                  <h2 className="mt-2 font-display text-2xl font-extrabold text-[#0F2744]">
                    Most Popular Routes
                  </h2>
                </div>
                <Link to="/routes" className="text-xs font-bold text-[#0F2744] hover:text-[#C8962E]">
                  All Routes →
                </Link>
              </div>
              <div className="mt-6 space-y-3">
                {routes.slice(0, 5).map((rt) => (
                  <div
                    key={rt.id}
                    className="card-surface flex flex-wrap items-center justify-between gap-3 p-4"
                  >
                    <div>
                      <h3 className="font-display text-base font-bold text-[#0F2744]">
                        {rt.origin} → {rt.destination}
                      </h3>
                      <p className="text-xs text-slate-500">
                        {rt.distanceKm} km • {rt.estimatedDuration} • {rt.highwayInfo}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <span className="block text-[11px] text-slate-400">Sedan From</span>
                        <span className="font-display text-base font-extrabold text-[#0F2744]">
                          ₹{rt.sedanFare.toLocaleString('en-IN')}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setPrefillRoute({ origin: rt.origin, destination: rt.destination });
                          scrollToBooking();
                        }}
                        className="btn-gold px-3.5 py-2 text-xs font-bold"
                      >
                        Book
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Gallery Preview */}
      <section className="bg-slate-100/70 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#C8962E]">
                Visual Showcase
              </span>
              <h2 className="mt-2 font-display text-2xl font-extrabold text-[#0F2744]">
                Fleet & Tour Gallery
              </h2>
            </div>
            <Link to="/gallery" className="text-sm font-bold text-[#0F2744] hover:text-[#C8962E]">
              Open Gallery →
            </Link>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
            {gallery.map((g) => (
              <Link
                key={g.id}
                to="/gallery"
                className="group relative h-40 overflow-hidden rounded-2xl bg-slate-200"
              >
                <img
                  src={g.imageUrl}
                  alt={g.imageAlt}
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-110"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 p-2.5 text-[11px] font-semibold text-white">
                  {g.title}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials + Share Experience */}
      <TestimonialsSection />

      {/* FAQ Accordion */}
      <section className="py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#C8962E]">
              Got Questions?
            </span>
            <h2 className="mt-2 font-display text-3xl font-extrabold text-[#0F2744]">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="mt-8 space-y-3">
            {MOCK_FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="card-surface overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="flex w-full items-center justify-between px-6 py-4 text-left"
                  >
                    <span className="font-display text-base font-bold text-[#0F2744]">{item.q}</span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-[#C8962E] transition ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-slate-100 px-6 pb-5 pt-3 text-sm leading-relaxed text-slate-600">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
