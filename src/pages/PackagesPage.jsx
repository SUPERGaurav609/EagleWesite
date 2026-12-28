import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, Clock } from 'lucide-react';
import SeoHead from '../components/seo/SeoHead';
import { packageService } from '../services/packageService';
import { seoService } from '../services/seoService';

export default function PackagesPage() {
  const [packages, setPackages] = useState([]);
  const [seoMeta, setSeoMeta] = useState(null);

  useEffect(() => {
    packageService.getPackages().then((r) => setPackages(r?.data || []));
    seoService.getSeoMetaByRoute('/packages').then((r) => setSeoMeta(r?.data || null));
  }, []);

  return (
    <>
      <SeoHead title={seoMeta?.title} description={seoMeta?.description} canonical={seoMeta?.canonical} />
      <section className="bg-[#0F2744] py-14 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#C8962E]">
            All-India Holiday Cabs
          </span>
          <h1 className="mt-2 font-display text-3xl font-extrabold sm:text-4xl">
            Curated Tour Packages
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-slate-300">
            Private AC cab packages with hill-certified chauffeurs, flexible photo stops, and transparent itineraries.
          </p>
        </div>
      </section>

      <section className="py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
            {packages.map((pkg) => (
              <div key={pkg.id} className="card-surface flex flex-col overflow-hidden">
                <div className="relative h-56 overflow-hidden">
                  <img src={pkg.imageUrl} alt={pkg.imageAlt} className="h-full w-full object-cover" />
                  {pkg.discountPercent > 0 && (
                    <span className="absolute left-3 top-3 rounded-full bg-[#C8962E] px-3 py-1 text-xs font-extrabold text-slate-950">
                      Save {pkg.discountPercent}%
                    </span>
                  )}
                </div>
                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <div className="flex items-center gap-3 text-xs font-semibold text-[#C8962E]">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" /> {pkg.duration}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" /> {pkg.destination}
                      </span>
                    </div>
                    <h2 className="mt-2 font-display text-xl font-bold text-[#0F2744]">{pkg.title}</h2>
                    <p className="mt-2 text-sm text-slate-600">{pkg.summary}</p>
                  </div>
                  <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
                    <div>
                      <span className="text-xs text-slate-500">Starting Package</span>
                      <p className="font-display text-xl font-extrabold text-[#0F2744]">
                        ₹{pkg.startingPackagePrice.toLocaleString('en-IN')}
                      </p>
                    </div>
                    <Link to={`/packages/${pkg.slug}`} className="btn-gold py-2.5 text-xs font-bold">
                      Itinerary & Book <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
