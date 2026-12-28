import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import SeoHead from '../components/seo/SeoHead';
import { galleryService } from '../services/galleryService';
import { seoService } from '../services/seoService';

const CATEGORIES = ['All', 'Fleet', 'Tours', 'Events', 'Chauffeurs'];

export default function GalleryPage() {
  const [items, setItems] = useState([]);
  const [category, setCategory] = useState('All');
  const [lightbox, setLightbox] = useState(null);
  const [seoMeta, setSeoMeta] = useState(null);

  useEffect(() => {
    galleryService.getGallery(category).then((r) => setItems(r?.data || []));
  }, [category]);

  useEffect(() => {
    seoService.getSeoMetaByRoute('/gallery').then((r) => setSeoMeta(r?.data || null));
  }, []);

  return (
    <>
      <SeoHead title={seoMeta?.title} description={seoMeta?.description} canonical={seoMeta?.canonical} />
      <section className="bg-[#0F2744] py-14 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#C8962E]">
            On The Road
          </span>
          <h1 className="mt-2 font-display text-3xl font-extrabold sm:text-4xl">
            Fleet & Tour Gallery
          </h1>
        </div>
      </section>

      <section className="py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                  category === cat
                    ? 'bg-[#0F2744] text-white'
                    : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setLightbox(item)}
                className="card-surface group overflow-hidden text-left"
              >
                <div className="relative h-60 overflow-hidden bg-slate-100">
                  <img
                    src={item.imageUrl}
                    alt={item.imageAlt}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-[#0F2744]/90 px-3 py-1 text-[11px] font-bold text-[#C8962E]">
                    {item.category}
                  </span>
                </div>
                <div className="p-4">
                  <h2 className="font-display text-base font-bold text-[#0F2744]">{item.title}</h2>
                  {item.caption && <p className="mt-1 text-xs text-slate-500">{item.caption}</p>}
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {lightbox && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setLightbox(null)}
        >
          <div className="relative max-w-3xl overflow-hidden rounded-2xl bg-white" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setLightbox(null)}
              aria-label="Close lightbox"
              className="absolute right-3 top-3 rounded-full bg-black/60 p-2 text-white hover:bg-black"
            >
              <X className="h-5 w-5" />
            </button>
            <img src={lightbox.imageUrl} alt={lightbox.imageAlt} className="max-h-[75vh] w-full object-cover" />
            <div className="p-4">
              <h3 className="font-display text-lg font-bold text-[#0F2744]">{lightbox.title}</h3>
              {lightbox.caption && <p className="text-sm text-slate-600">{lightbox.caption}</p>}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
