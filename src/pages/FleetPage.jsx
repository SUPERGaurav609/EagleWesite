import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Users, Briefcase, CheckCircle2, ArrowRight } from 'lucide-react';
import SeoHead from '../components/seo/SeoHead';
import { VEHICLE_CATEGORIES } from '../constants/schemas';
import { fleetService } from '../services/fleetService';
import { seoService } from '../services/seoService';

export default function FleetPage() {
  const [fleet, setFleet] = useState([]);
  const [category, setCategory] = useState('ALL');
  const [seoMeta, setSeoMeta] = useState(null);

  useEffect(() => {
    fleetService.getFleet().then((r) => setFleet((r?.data || []).filter((f) => f.isActive !== false)));
    seoService.getSeoMetaByRoute('/fleet').then((r) => setSeoMeta(r?.data || null));
  }, []);

  const filtered = category === 'ALL' ? fleet : fleet.filter((f) => f.category === category);

  return (
    <>
      <SeoHead title={seoMeta?.title} description={seoMeta?.description} canonical={seoMeta?.canonical} />
      <section className="bg-[#0F2744] py-14 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#C8962E]">
            Sanitized & GPS-Tracked
          </span>
          <h1 className="mt-2 font-display text-3xl font-extrabold sm:text-4xl">
            Fleet & Transparent Pricing
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-slate-300">
            Compare Sedans, MPVs, SUVs, Vans, Mini Buses, Luxury Cars & Premium sedans across outstation and local hourly slabs.
          </p>
        </div>
      </section>

      <section className="py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap gap-2">
            {['ALL', ...VEHICLE_CATEGORIES].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                  category === cat
                    ? 'bg-[#0F2744] text-white'
                    : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="mt-8 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((item) => (
              <div key={item.id} className="card-surface flex flex-col overflow-hidden">
                <div className="relative h-52 bg-slate-100">
                  <img src={item.imageUrl} alt={item.imageAlt} className="h-full w-full object-cover" />
                  <span className="absolute left-3 top-3 rounded-full bg-[#0F2744] px-3 py-1 text-xs font-bold text-[#C8962E]">
                    {item.category}
                  </span>
                </div>
                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="font-display text-xl font-bold text-[#0F2744]">{item.name}</h2>
                      <span className="font-display text-lg font-extrabold text-[#C8962E]">
                        ₹{item.ratePerKm}/km
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-slate-600">{item.description}</p>
                    <div className="mt-4 flex flex-wrap gap-4 text-xs font-medium text-slate-700">
                      <span className="inline-flex items-center gap-1">
                        <Users className="h-4 w-4 text-[#C8962E]" /> {item.seats} Seats
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Briefcase className="h-4 w-4 text-[#C8962E]" /> {item.luggageCapacity} Bags
                      </span>
                      <span>{item.fuelType}</span>
                    </div>
                    <ul className="mt-4 grid grid-cols-2 gap-1.5 text-xs text-slate-600">
                      {item.features?.slice(0, 4).map((feat) => (
                        <li key={feat} className="flex items-center gap-1">
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> {feat}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 text-xs">
                    <div>
                      <span className="text-slate-400">Local 8Hr/80Km:</span>{' '}
                      <strong className="text-[#0F2744]">₹{item.local8Hr80KmRate}</strong>
                    </div>
                    <Link to={`/fleet/${item.slug}`} className="btn-primary py-2 text-xs">
                      Details & Book <ArrowRight className="h-3.5 w-3.5" />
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
