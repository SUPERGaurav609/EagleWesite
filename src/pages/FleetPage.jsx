import { useState, useEffect } from 'react';
import SeoHead from '../components/seo/SeoHead';
import FleetCard from '../components/fleet/FleetCard';
import { VEHICLE_CATEGORIES } from '../constants/schemas';
import { fleetService } from '../services/fleetService';
import { seoService } from '../services/seoService';
import { useSiteSettings } from '../context/SiteSettingsContext';

export default function FleetPage() {
  const { siteSettings } = useSiteSettings();
  const [fleet, setFleet] = useState([]);
  const [category, setCategory] = useState('ALL');
  const [seoMeta, setSeoMeta] = useState(null);
  const [bannerSlide, setBannerSlide] = useState(0);

  const fleetBanners = [
    siteSettings.heroBannerUrl || '/image.png',
    '/image%20copy.png',
    '/image%20copy%202.png',
    '/image%20copy%203.png',
  ];

  useEffect(() => {
    const t = setInterval(() => setBannerSlide((prev) => (prev + 1) % fleetBanners.length), 2000);
    return () => clearInterval(t);
  }, [fleetBanners.length]);

  useEffect(() => {
    fleetService.getFleet().then((r) => setFleet((r?.data || []).filter((f) => f.isActive !== false)));
    seoService.getSeoMetaByRoute('/fleet').then((r) => setSeoMeta(r?.data || null));
  }, []);

  const filtered = category === 'ALL' ? fleet : fleet.filter((f) => f.category === category);

  return (
    <>
      <SeoHead title={seoMeta?.title} description={seoMeta?.description} canonical={seoMeta?.canonical} />
      {/* Top Hero Banner (Auto-fading scenic slider like AboutPage) */}
      <section className="relative overflow-hidden bg-[#0F2744] py-16 text-white sm:py-20">
        {fleetBanners.map((src, idx) => (
          <img
            key={src}
            src={src}
            alt={siteSettings.heroBannerAlt || 'EAGLE CABS fleet showcase'}
            className={`absolute inset-0 h-full w-full object-cover object-center transition-all duration-700 ease-in-out ${
              bannerSlide === idx ? 'scale-100 opacity-100' : 'scale-105 opacity-0'
            }`}
          />
        ))}
        <div className="absolute inset-0 bg-gradient-to-r from-[#09192D]/70 via-[#0F2744]/55 to-[#09192D]/65" />

        <div className="relative z-10 mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#C8962E]">
            Sanitized &amp; GPS-Tracked
          </span>
          <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-white drop-shadow-sm sm:text-4xl">
            Fleet &amp; Transparent Pricing
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-100 drop-shadow-sm">
            Compare Sedans, MPVs, SUVs, Vans, Mini Buses, Luxury Cars &amp; Premium sedans across outstation and local hourly slabs.
          </p>
        </div>
      </section>

      <section className="w-full bg-[#F8FAFC] py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap gap-2.5">
            {['ALL', ...VEHICLE_CATEGORIES].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-[10px] px-4 py-2 text-xs font-semibold transition ${
                  category === cat
                    ? 'bg-[#0F2744] text-white shadow-[0_6px_16px_rgba(15,39,68,0.22)]'
                    : 'border border-slate-200/80 bg-white text-slate-700 shadow-[0_3px_10px_rgba(15,39,68,0.06)] hover:border-[#1B4978] hover:text-[#0F2744]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="mt-8 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((item) => (
              <FleetCard key={item.id} item={item} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
