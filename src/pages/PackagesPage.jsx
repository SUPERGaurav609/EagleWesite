import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  MapPin,
  Clock,
  Tag,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  XCircle,
  X,
  Eye,
  CalendarCheck,
} from 'lucide-react';
import SeoHead from '../components/seo/SeoHead';
import BookingWidget from '../components/booking/BookingWidget';
import { packageService } from '../services/packageService';
import { routeService } from '../services/routeService';
import { seoService } from '../services/seoService';
import { useSiteSettings } from '../context/SiteSettingsContext';

export default function PackagesPage() {
  const { siteSettings } = useSiteSettings();
  const [packages, setPackages] = useState([]);
  const [cities, setCities] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [seoMeta, setSeoMeta] = useState(null);

  const [readMore, setReadMore] = useState(false);
  const [showAllCities, setShowAllCities] = useState(false);
  const [selectedPackageId, setSelectedPackageId] = useState('');
  const [prefillRoute, setPrefillRoute] = useState(null);

  // Modals: Package Details Modal & Booking Modal
  const [detailPkg, setDetailPkg] = useState(null);
  const [bookingPkg, setBookingPkg] = useState(null);

  useEffect(() => {
    packageService
      .getPackages()
      .then((r) => setPackages((r?.data || []).filter((p) => p.isActive !== false)))
      .catch(() => setPackages([]));
    routeService.getDestinations().then((r) => setCities(r?.data || []));
    routeService.getRoutes().then((r) => setRoutes(r?.data || []));
    seoService.getSeoMetaByRoute('/packages').then((r) => setSeoMeta(r?.data || null));
  }, []);

  // Close open modals on Escape
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setDetailPkg(null);
        setBookingPkg(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const visibleCities = showAllCities ? cities : cities.slice(0, 10);

  const handleOpenBookingModal = (pkg) => {
    setSelectedPackageId(pkg.id);
    setDetailPkg(null);
    setBookingPkg(pkg);
  };

  return (
    <>
      <SeoHead
        title={seoMeta?.title || `Tour Packages | ${siteSettings.brandName}`}
        description={seoMeta?.description}
        canonical={seoMeta?.canonical}
      />

      {/* TWO-COLUMN LAYOUT: Scrollable Left Content + Fixed/Sticky Right Booking Form */}
      <div className="w-full bg-[#F8FAFC]">
        <div className="w-full px-4 pb-16 pt-6 sm:px-6 lg:px-8">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_370px] lg:items-start xl:grid-cols-[minmax(0,1fr)_390px]">
            {/* LEFT SCROLLABLE COLUMN */}
            <div className="min-w-0 space-y-8">
              {/* 1. Hero Banner Card */}
              <section className="relative h-[50vh] min-h-[340px] overflow-hidden rounded-[10px] border border-slate-200/80 bg-[#0F2744] shadow-[0_6px_24px_rgba(15,39,68,0.12)] sm:h-[65vh] lg:h-[80vh]">
                <img
                  src={siteSettings.heroBannerUrl || '/image.png'}
                  alt={siteSettings.heroBannerAlt}
                  className="h-full w-full object-cover object-center"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-black/65 via-black/25 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6 text-white sm:p-8">
                  <span className="inline-block rounded-[10px] bg-[#C8962E] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-950">
                    All-India Holiday Cabs
                  </span>
                  <h1 className="mt-2.5 font-display text-2xl font-extrabold tracking-tight text-white sm:text-4xl">
                    Plan Your Dream Journey
                  </h1>
                  <p className="mt-1.5 max-w-xl text-xs text-slate-200 sm:text-sm">
                    Explore handpicked private AC cab tour packages from your city with verified chauffeurs.
                  </p>
                </div>
              </section>

              {/* 2. Trending Cab Packages Info Card (with Read More) */}
              <section className="rounded-[10px] border border-slate-200/80 border-l-4 border-l-[#1B4978] bg-white p-6 shadow-[0_4px_18px_rgba(15,39,68,0.08)] sm:p-8">
                <h2 className="font-display text-xl font-extrabold text-[#0F2744] sm:text-2xl">
                  Trending Cab Packages – {siteSettings.brandName}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  Trending Cab Packages by <strong>{siteSettings.brandName}</strong> is a dedicated
                  collection of our most popular multi-day road trips across India. Every itinerary
                  is designed for families, couples, and corporate groups seeking comfortable,
                  sanitized AC cabs with experienced highway and hill chauffeurs.
                </p>

                {readMore && (
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">
                    Whether you are planning the iconic Golden Triangle (Delhi–Agra–Jaipur), a
                    snow retreat to Shimla &amp; Manali, a spiritual escape to Haridwar &amp;
                    Rishikesh, or a royal Rajasthan heritage circuit, you get upfront transparent
                    billing, zero hidden charges, GST-ready invoices, and 24x7 dispatch support.
                  </p>
                )}

                <button
                  type="button"
                  onClick={() => setReadMore((prev) => !prev)}
                  className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#1B4978] hover:underline"
                >
                  {readMore ? 'Read Less' : 'Read More'}
                  {readMore ? (
                    <ChevronUp className="h-3.5 w-3.5" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5" />
                  )}
                </button>
              </section>

              {/* 4. Explore Our Packages (Horizontal Cards) */}
              <section className="space-y-6">
                <div>
                  <h2 className="font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">
                    Explore Our <span className="text-[#1B4978]">Packages</span>
                  </h2>
                  <p className="mt-1.5 text-sm text-slate-500">
                    Curated travel experiences designed for comfort and adventure.
                  </p>
                </div>

                <div className="space-y-5">
                  {packages.map((pkg) => (
                    <article
                      key={pkg.id}
                      className="group flex flex-col gap-6 rounded-[10px] border border-slate-200/80 bg-white p-5 shadow-[0_4px_18px_rgba(15,39,68,0.08)] transition duration-200 hover:-translate-y-0.5 hover:border-[#1B4978]/40 hover:shadow-[0_12px_28px_rgba(15,39,68,0.15)] sm:min-h-[240px] sm:flex-row sm:items-center sm:p-6"
                    >
                      {/* Left Image */}
                      <div className="relative h-52 w-full shrink-0 overflow-hidden rounded-[10px] bg-slate-100 sm:h-56 sm:w-72 md:w-80">
                        <img
                          src={pkg.imageUrl}
                          alt={pkg.imageAlt}
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                        />
                        {pkg.discountPercent > 0 && (
                          <span className="absolute left-2.5 top-2.5 rounded-[10px] bg-[#C8962E] px-2.5 py-1 text-[11px] font-extrabold text-slate-950 shadow-sm">
                            Save {pkg.discountPercent}%
                          </span>
                        )}
                      </div>

                      {/* Right Content */}
                      <div className="flex min-w-0 flex-1 flex-col justify-between">
                        <div>
                          <h3 className="font-display text-xl font-extrabold text-[#0F2744] group-hover:text-[#1B4978]">
                            {pkg.title}
                          </h3>

                          <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs font-semibold text-slate-600">
                            <span className="inline-flex items-center gap-1.5 text-[#1B4978]">
                              <Clock className="h-3.5 w-3.5" />
                              {pkg.duration}
                            </span>
                            <span className="inline-flex items-center gap-1.5 font-bold text-[#0F2744]">
                              <Tag className="h-3.5 w-3.5 text-[#C8962E]" />
                              ₹{pkg.startingPackagePrice.toLocaleString('en-IN')}
                            </span>
                            <span className="inline-flex items-center gap-1.5 text-slate-600">
                              <MapPin className="h-3.5 w-3.5 text-[#1B4978]" />
                              {pkg.destination}
                            </span>
                          </div>

                          <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-slate-600">
                            {pkg.summary}
                          </p>
                        </div>

                        <div className="mt-5 flex flex-wrap items-center gap-3">
                          <Link
                            to={`/packages/${pkg.slug}`}
                            className="inline-flex items-center gap-1.5 rounded-[10px] border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-[#0F2744] shadow-sm transition hover:border-[#1B4978] hover:bg-slate-50"
                          >
                            <Eye className="h-3.5 w-3.5 text-[#1B4978]" />
                            View Details
                          </Link>
                          <Link
                            to={`/packages/${pkg.slug}#book-package`}
                            className="inline-flex items-center gap-1.5 rounded-[10px] bg-[#0F2744] px-5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#1B4978]"
                          >
                            <CalendarCheck className="h-3.5 w-3.5 text-[#C8962E]" />
                            Book Now
                          </Link>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </section>

              {/* 5. Tour Services in Popular Cities */}
              <section className="rounded-[10px] border border-slate-200/80 bg-white p-6 shadow-[0_4px_18px_rgba(15,39,68,0.08)] sm:p-8">
                <h2 className="font-display text-xl font-extrabold text-slate-900 sm:text-2xl">
                  Tour Services in <span className="text-[#1B4978]">Popular Cities</span>
                </h2>
                <span className="mt-2 block h-1 w-12 rounded-full bg-[#C8962E]" />

                <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
                  {visibleCities.map((c) => (
                    <Link
                      key={c.id}
                      to="/routes"
                      className="rounded-[10px] border border-slate-200/80 bg-white px-3 py-3 text-center text-xs font-semibold text-[#0F2744] shadow-[0_4px_14px_rgba(15,39,68,0.07)] transition duration-200 hover:-translate-y-0.5 hover:border-[#1B4978]/50 hover:text-[#1B4978] hover:shadow-[0_10px_22px_rgba(15,39,68,0.13)]"
                    >
                      {c.name}
                    </Link>
                  ))}
                </div>

                {cities.length > 10 && (
                  <div className="mt-6 text-center">
                    <button
                      type="button"
                      onClick={() => setShowAllCities((prev) => !prev)}
                      className="inline-flex items-center gap-1.5 rounded-[10px] border border-[#1B4978] bg-white px-5 py-2 text-xs font-bold text-[#1B4978] shadow-[0_3px_10px_rgba(15,39,68,0.08)] transition hover:bg-[#1B4978] hover:text-white"
                    >
                      {showAllCities ? (
                        <>
                          View Less <ChevronUp className="h-3.5 w-3.5" />
                        </>
                      ) : (
                        <>
                          View More <ChevronDown className="h-3.5 w-3.5" />
                        </>
                      )}
                    </button>
                  </div>
                )}
              </section>
            </div>

            {/* RIGHT FIXED / STICKY BOOKING FORM */}
            <aside className="min-w-0 lg:sticky lg:top-20 lg:self-start">
              <BookingWidget
                variant="sidebar"
                externalServiceType={selectedPackageId ? 'packages' : 'outstation'}
                preselectedPackageId={selectedPackageId}
                prefillRoute={prefillRoute}
              />
            </aside>
          </div>
        </div>
      </div>

      {/* 6. FULL-WIDTH BOTTOM SECTION: Most Popular Routes */}
      <section className="w-full bg-white py-14">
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
              <button
                key={rt.id}
                type="button"
                onClick={() => {
                  setPrefillRoute({ origin: rt.origin, destination: rt.destination });
                  document.getElementById('booking-widget')?.scrollIntoView({
                    behavior: 'smooth',
                    block: 'center',
                  });
                }}
                className="group flex items-center justify-between gap-3 rounded-[10px] border border-slate-200/80 bg-white px-4 py-3.5 text-left shadow-[0_4px_18px_rgba(15,39,68,0.08)] transition duration-200 hover:-translate-y-0.5 hover:border-[#1B4978]/50 hover:shadow-[0_12px_28px_rgba(15,39,68,0.15)]"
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
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* MODAL 1: PACKAGE DETAILS MODAL */}
      {detailPkg && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-sm"
          onClick={() => setDetailPkg(null)}
        >
          <div
            className="relative flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-[7px] border border-slate-200 bg-white shadow-[0_24px_60px_rgba(15,39,68,0.30)]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header Image */}
            <div className="relative h-52 shrink-0 bg-[#0F2744] sm:h-60">
              <img
                src={detailPkg.imageUrl}
                alt={detailPkg.imageAlt}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#09192D]/95 via-[#09192D]/40 to-transparent" />
              <button
                type="button"
                onClick={() => setDetailPkg(null)}
                aria-label="Close package details"
                className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-[10px] bg-black/55 text-white transition hover:bg-black"
              >
                <X className="h-5 w-5" />
              </button>
              <div className="absolute inset-x-0 bottom-0 p-5 text-white sm:p-6">
                <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-[#DFB04C]">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" /> {detailPkg.duration}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" /> {detailPkg.destination}
                  </span>
                </div>
                <h3 className="mt-1.5 font-display text-2xl font-extrabold">{detailPkg.title}</h3>
              </div>
            </div>

            {/* Modal Scrollable Body */}
            <div className="flex-1 space-y-6 overflow-y-auto p-5 sm:p-6">
              <p className="text-sm leading-relaxed text-slate-600">{detailPkg.summary}</p>

              {/* Highlights */}
              {detailPkg.highlights?.length > 0 && (
                <div className="rounded-[10px] border border-slate-200/80 bg-[#F8FAFC] p-4">
                  <h4 className="font-display text-sm font-bold uppercase tracking-wider text-[#0F2744]">
                    Trip Highlights
                  </h4>
                  <ul className="mt-3 grid gap-2 text-xs text-slate-700 sm:grid-cols-2">
                    {detailPkg.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#C8962E]" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Day-by-Day Itinerary */}
              {detailPkg.itinerary?.length > 0 && (
                <div>
                  <h4 className="font-display text-base font-extrabold text-[#0F2744]">
                    Day-by-Day Itinerary
                  </h4>
                  <div className="mt-3 space-y-3">
                    {detailPkg.itinerary.map((step) => (
                      <div
                        key={step.day}
                        className="rounded-[10px] border border-slate-200/80 border-l-4 border-l-[#C8962E] bg-white p-3.5 shadow-[0_2px_10px_rgba(15,39,68,0.04)]"
                      >
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#C8962E]">
                          Day {step.day}
                        </span>
                        <h5 className="font-display text-sm font-bold text-[#0F2744]">
                          {step.title}
                        </h5>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600">
                          {step.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Inclusions & Exclusions */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-[10px] border border-emerald-200/80 bg-emerald-50/50 p-4">
                  <h4 className="font-display text-xs font-bold uppercase tracking-wider text-emerald-900">
                    Inclusions
                  </h4>
                  <ul className="mt-2.5 space-y-1.5 text-xs text-slate-700">
                    {detailPkg.inclusions?.map((inc) => (
                      <li key={inc} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                        <span>{inc}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-[10px] border border-rose-200/80 bg-rose-50/50 p-4">
                  <h4 className="font-display text-xs font-bold uppercase tracking-wider text-rose-900">
                    Exclusions
                  </h4>
                  <ul className="mt-2.5 space-y-1.5 text-xs text-slate-700">
                    {detailPkg.exclusions?.map((exc) => (
                      <li key={exc} className="flex items-start gap-2">
                        <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-500" />
                        <span>{exc}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* Modal Footer CTA */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-[#F8FAFC] px-5 py-4 sm:px-6">
              <div>
                <span className="text-[11px] font-semibold uppercase text-slate-500">
                  Starting Package
                </span>
                <p className="font-display text-xl font-extrabold text-[#0F2744]">
                  ₹{detailPkg.startingPackagePrice.toLocaleString('en-IN')}{' '}
                  <span className="text-xs font-medium text-slate-500">
                    (approx. ₹{detailPkg.pricePerPerson.toLocaleString('en-IN')}/person)
                  </span>
                </p>
              </div>
              <div className="flex items-center gap-2.5">
                <Link
                  to={`/packages/${detailPkg.slug}`}
                  className="rounded-[10px] border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-[#0F2744] transition hover:bg-slate-50"
                >
                  Open Full Page
                </Link>
                <button
                  type="button"
                  onClick={() => handleOpenBookingModal(detailPkg)}
                  className="inline-flex items-center gap-1.5 rounded-[10px] bg-[#0F2744] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#1B4978]"
                >
                  Book Now <ArrowRight className="h-3.5 w-3.5 text-[#C8962E]" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: INSTANT PACKAGE BOOKING MODAL */}
      {bookingPkg && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-sm"
          onClick={() => setBookingPkg(null)}
        >
          <div
            className="relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-[7px] border border-slate-200 bg-white shadow-[0_24px_60px_rgba(15,39,68,0.30)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 border-b border-slate-200 bg-[#0F2744] px-5 py-4 text-white sm:px-6">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#C8962E]">
                  Book Tour Package
                </span>
                <h3 className="font-display text-lg font-extrabold sm:text-xl">
                  {bookingPkg.title}
                </h3>
                <p className="text-xs text-slate-300">
                  {bookingPkg.duration} • {bookingPkg.destination} • Starting ₹
                  {bookingPkg.startingPackagePrice.toLocaleString('en-IN')}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setBookingPkg(null)}
                aria-label="Close booking modal"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-white/10 text-white transition hover:bg-white/20"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto bg-[#F8FAFC] p-4 sm:p-6">
              <BookingWidget preselectedPackageId={bookingPkg.id} />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
