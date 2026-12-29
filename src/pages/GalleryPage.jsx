import { useState, useEffect } from 'react';
import SeoHead from '../components/seo/SeoHead';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { seoService } from '../services/seoService';

export default function GalleryPage() {
  const { siteSettings } = useSiteSettings();
  const [seoMeta, setSeoMeta] = useState(null);
  const [bannerSlide, setBannerSlide] = useState(0);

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
    seoService.getSeoMetaByRoute('/gallery').then((r) => setSeoMeta(r?.data || null));
  }, []);

  return (
    <>
      <SeoHead
        title={seoMeta?.title}
        description={seoMeta?.description}
        canonical={seoMeta?.canonical}
      />

      {/* Top Hero Banner (Auto-fading scenic slider matching AboutPage) */}
      <section className="relative overflow-hidden bg-[#0F2744] py-16 text-white sm:py-20">
        {heroBanners.map((src, idx) => (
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
            On The Road
          </span>
          <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-white drop-shadow-sm sm:text-4xl">
            Fleet &amp; Tour Gallery
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-100 drop-shadow-sm">
            Explore our sanitized sedans, Innova Crysta SUVs, Maharaja Tempo Travellers, and scenic India tour memories.
          </p>
        </div>
      </section>
    </>
  );
}
