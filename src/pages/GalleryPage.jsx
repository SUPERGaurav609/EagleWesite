import { useState, useEffect, useCallback } from 'react';
import { X, ChevronLeft, ChevronRight, Maximize2, Image as ImageIcon } from 'lucide-react';
import SeoHead from '../components/seo/SeoHead';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { galleryService } from '../services/galleryService';
import { seoService } from '../services/seoService';

export default function GalleryPage() {
  const { siteSettings } = useSiteSettings();
  const [seoMeta, setSeoMeta] = useState(null);
  const [bannerSlide, setBannerSlide] = useState(0);
  const [items, setItems] = useState([]);
  const [lightboxIdx, setLightboxIdx] = useState(-1);
  const [loading, setLoading] = useState(true);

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

  useEffect(() => {
    setLoading(true);
    setLightboxIdx(-1);
    galleryService
      .getGallery()
      .then((r) => setItems(r?.data || []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  const handlePrev = useCallback(() => {
    if (!items.length) return;
    setLightboxIdx((prev) => (prev - 1 + items.length) % items.length);
  }, [items.length]);

  const handleNext = useCallback(() => {
    if (!items.length) return;
    setLightboxIdx((prev) => (prev + 1) % items.length);
  }, [items.length]);

  useEffect(() => {
    if (lightboxIdx < 0) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setLightboxIdx(-1);
      if (e.key === 'ArrowLeft') handlePrev();
      if (e.key === 'ArrowRight') handleNext();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIdx, handlePrev, handleNext]);

  const activeItem = lightboxIdx >= 0 ? items[lightboxIdx] : null;

  return (
    <>
      <SeoHead
        title={seoMeta?.title || `Gallery | ${siteSettings.brandName}`}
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

      {/* Gallery Grid Section */}
      <section
        className="w-full bg-[#F8FAFC] py-12"
        style={{ fontFamily: "'Roboto Variable', 'Roboto', system-ui, sans-serif" }}
      >
        <div className="mx-auto w-full max-w-[1400px] px-4 sm:px-6 lg:px-8">
          {/* Centered Heading */}
          <div className="text-center">
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Our Travel <span className="text-[#1B4978]">Gallery</span>
            </h2>
          </div>

          {/* Photo Grid */}
          {loading ? (
            <div className="py-16 text-center text-sm text-slate-500">Loading gallery photos...</div>
          ) : items.length === 0 ? (
            <div className="mt-8 rounded-[10px] border border-slate-200/80 bg-white py-16 text-center shadow-[0_6px_22px_rgba(15,39,68,0.08)]">
              <ImageIcon className="mx-auto h-10 w-10 text-slate-300" />
              <p className="mt-3 text-sm font-semibold text-slate-700">
                No gallery photos available yet.
              </p>
            </div>
          ) : (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {items.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setLightboxIdx(idx)}
                  className="group flex flex-col overflow-hidden rounded-[10px] border border-slate-200/80 bg-white text-left shadow-[0_8px_28px_rgba(15,39,68,0.10)] transition duration-200 hover:-translate-y-1 hover:border-[#1B4978]/40 hover:shadow-[0_16px_38px_rgba(15,39,68,0.16)]"
                >
                  <div className="relative flex h-56 w-full items-center justify-center overflow-hidden bg-slate-50 p-2">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="h-full w-full rounded-[10px] object-contain transition duration-500 group-hover:scale-[1.03]"
                    />
                    <span className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-[10px] bg-white/90 text-[#0F2744] opacity-0 shadow-sm transition group-hover:opacity-100">
                      <Maximize2 className="h-4 w-4" />
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <h3 className="line-clamp-1 text-sm font-semibold text-[#0F2744] group-hover:text-[#1B4978] sm:text-base">
                        {item.title}
                      </h3>
                      {item.description && (
                        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-500">
                          {item.description}
                        </p>
                      )}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Lightbox Modal with Prev / Next Navigation */}
      {activeItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-sm"
          onClick={() => setLightboxIdx(-1)}
        >
          <div
            className="relative w-full max-w-4xl overflow-hidden rounded-[10px] border border-slate-700/60 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxIdx(-1)}
              aria-label="Close lightbox"
              className="absolute right-3 top-3 z-20 flex h-9 w-9 items-center justify-center rounded-[10px] border border-slate-200 bg-white/95 text-[#0F2744] shadow-sm transition hover:bg-[#0F2744] hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="relative bg-white p-4 sm:p-6">
              <img
                src={activeItem.image}
                alt={activeItem.title}
                className="mx-auto max-h-[70vh] w-full object-contain"
              />

              {items.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous photo"
                    onClick={handlePrev}
                    className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-[10px] border border-slate-200 bg-white/95 text-[#0F2744] shadow-sm transition hover:bg-[#0F2744] hover:text-white"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next photo"
                    onClick={handleNext}
                    className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-[10px] border border-slate-200 bg-white/95 text-[#0F2744] shadow-sm transition hover:bg-[#0F2744] hover:text-white"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-white px-5 py-4">
              <div>
                <h3 className="text-base font-semibold text-[#0F2744]">{activeItem.title}</h3>
                {activeItem.description && (
                  <p className="mt-1 text-xs text-slate-600">{activeItem.description}</p>
                )}
              </div>
              <span className="rounded-[10px] bg-[#EDF3FA] px-3 py-1 text-xs font-semibold text-[#0F2744]">
                {lightboxIdx + 1} / {items.length}
              </span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
