import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CheckCircle2, XCircle, Clock, MapPin, ArrowLeft } from 'lucide-react';
import SeoHead from '../components/seo/SeoHead';
import BookingWidget from '../components/booking/BookingWidget';
import { packageService } from '../services/packageService';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { buildOfferJsonLd, buildBreadcrumbJsonLd } from '../utils/seoUtils';

export default function PackageDetailsPage() {
  const { slug } = useParams();
  const { siteSettings } = useSiteSettings();
  const [pkg, setPkg] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    packageService
      .getPackageBySlug(slug)
      .then((r) => setPkg(r?.data || null))
      .catch(() => setPkg(null))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return <div className="mx-auto max-w-5xl px-4 py-20 text-center text-slate-500">Loading package...</div>;
  }

  if (!pkg) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-[#0F2744]">Tour Package Not Found</h1>
        <Link to="/packages" className="btn-primary mt-5">
          Back to Packages
        </Link>
      </div>
    );
  }

  const jsonLd = [
    buildOfferJsonLd(pkg, siteSettings),
    buildBreadcrumbJsonLd([
      { name: 'Home', url: '/' },
      { name: 'Tour Packages', url: '/packages' },
      { name: pkg.title, url: `/packages/${pkg.slug}` },
    ]),
  ];

  return (
    <>
      <SeoHead
        title={`${pkg.title} (${pkg.duration}) | ${siteSettings.brandName}`}
        description={pkg.summary}
        ogImage={pkg.imageUrl}
        jsonLd={jsonLd}
      />

      <section className="bg-[#0F2744] py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Link to="/packages" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C8962E] hover:underline">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Tour Packages
          </Link>
          <div className="mt-4 grid items-center gap-8 lg:grid-cols-2">
            <div>
              <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-[#DFB04C]">
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-4 w-4" /> {pkg.duration}
                </span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-4 w-4" /> {pkg.destination}
                </span>
              </div>
              <h1 className="mt-3 font-display text-3xl font-extrabold sm:text-4xl">{pkg.title}</h1>
              <p className="mt-3 text-sm leading-relaxed text-slate-200">{pkg.summary}</p>
              <div className="mt-6 flex items-baseline gap-3">
                <span className="font-display text-3xl font-extrabold text-[#C8962E]">
                  ₹{pkg.startingPackagePrice.toLocaleString('en-IN')}
                </span>
                <span className="text-xs text-slate-300">
                  Private cab package (approx. ₹{pkg.pricePerPerson.toLocaleString('en-IN')}/person)
                </span>
              </div>
            </div>
            <div className="overflow-hidden rounded-3xl shadow-elevated">
              <img src={pkg.imageUrl} alt={pkg.imageAlt} className="h-72 w-full object-cover sm:h-80" />
            </div>
          </div>
        </div>
      </section>

      <section className="py-12">
        <div className="mx-auto max-w-7xl space-y-12 px-4 sm:px-6 lg:px-8">
          {/* Itinerary & Highlights */}
          <div className="grid gap-8 lg:grid-cols-3">
            <div className="space-y-6 lg:col-span-2">
              <div className="card-surface p-6">
                <h2 className="font-display text-xl font-bold text-[#0F2744]">Day-by-Day Itinerary</h2>
                <div className="mt-5 space-y-4">
                  {pkg.itinerary?.map((step) => (
                    <div key={step.day} className="flex gap-4 border-l-2 border-[#C8962E] pl-4">
                      <div>
                        <span className="text-xs font-bold uppercase text-[#C8962E]">Day {step.day}</span>
                        <h3 className="font-display text-base font-bold text-[#0F2744]">{step.title}</h3>
                        <p className="mt-1 text-sm text-slate-600">{step.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="card-surface p-6">
                <h3 className="font-display text-lg font-bold text-[#0F2744]">Trip Highlights</h3>
                <ul className="mt-4 space-y-2.5 text-sm text-slate-700">
                  {pkg.highlights?.map((h) => (
                    <li key={h} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#C8962E]" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="card-surface p-6">
                <h3 className="font-display text-lg font-bold text-[#0F2744]">Inclusions & Exclusions</h3>
                <ul className="mt-3 space-y-2 text-xs text-slate-700">
                  {pkg.inclusions?.map((inc) => (
                    <li key={inc} className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" /> {inc}
                    </li>
                  ))}
                  {pkg.exclusions?.map((exc) => (
                    <li key={exc} className="flex items-center gap-2 text-slate-500">
                      <XCircle className="h-4 w-4 text-rose-400" /> {exc}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Direct Booking Widget Preselected for this Package */}
          <div>
            <h2 className="mb-4 font-display text-2xl font-extrabold text-[#0F2744]">
              Book {pkg.title} Now
            </h2>
            <BookingWidget preselectedPackageId={pkg.id} />
          </div>
        </div>
      </section>
    </>
  );
}
