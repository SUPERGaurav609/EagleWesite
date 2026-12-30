import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, ArrowRight } from 'lucide-react';
import SeoHead from '../components/seo/SeoHead';
import { routeService } from '../services/routeService';
import { seoService } from '../services/seoService';

export default function RoutesPage() {
  const [routes, setRoutes] = useState([]);
  const [cities, setCities] = useState([]);
  const [seoMeta, setSeoMeta] = useState(null);

  useEffect(() => {
    routeService.getRoutes({ active: true }).then((r) => setRoutes(r?.data || []));
    routeService.getDestinations(true).then((r) => setCities(r?.data || []));
    seoService.getSeoMetaByRoute('/routes').then((r) => setSeoMeta(r?.data || null));
  }, []);

  return (
    <>
      <SeoHead
        title={seoMeta?.title}
        description={seoMeta?.description}
        canonical={seoMeta?.canonical}
      />

      <section
        className="bg-[#0F2744] py-14 text-white"
        style={{ fontFamily: "'Roboto Variable', 'Roboto', system-ui, sans-serif" }}
      >
        <div className="mx-auto max-w-[1400px] px-4 text-center sm:px-6 lg:px-8">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#C8962E]">
            Fixed Intercity Estimates
          </span>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
            Popular Outstation Routes &amp; Cities
          </h1>
        </div>
      </section>

      <section
        className="w-full bg-[#F8FAFC] py-12"
        style={{ fontFamily: "'Roboto Variable', 'Roboto', system-ui, sans-serif" }}
      >
        <div className="mx-auto max-w-[1400px] space-y-12 px-4 sm:px-6 lg:px-8">
          <div className="overflow-hidden rounded-[10px] border border-slate-200/80 border-t-4 border-t-[#0F2744] bg-white shadow-[0_8px_28px_rgba(15,39,68,0.08)]">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-600">
                  <tr>
                    <th className="px-6 py-4">Route</th>
                    <th className="px-6 py-4">Distance / Time</th>
                    <th className="px-6 py-4">Sedan</th>
                    <th className="px-6 py-4">SUV (Innova)</th>
                    <th className="px-6 py-4">Tempo Traveller</th>
                    <th className="px-6 py-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {routes.map((rt) => (
                    <tr key={rt.id} className="transition hover:bg-slate-50/70">
                      <td className="px-6 py-4">
                        <Link
                          to={`/routes/${rt.slug}`}
                          className="font-bold text-[#0F2744] hover:text-[#1B4978]"
                        >
                          {rt.origin} → {rt.destination}
                        </Link>
                        {rt.city && <p className="text-xs text-slate-500">{rt.city}</p>}
                      </td>
                      <td className="px-6 py-4 text-slate-600">
                        {rt.distanceKm} km • {rt.estimatedDuration}
                      </td>
                      <td className="px-6 py-4 font-bold text-[#0F2744]">
                        ₹{Number(rt.sedanFare || 0).toLocaleString('en-IN')}
                      </td>
                      <td className="px-6 py-4 font-bold text-[#0F2744]">
                        ₹{Number(rt.suvFare || 0).toLocaleString('en-IN')}
                      </td>
                      <td className="px-6 py-4 font-bold text-[#0F2744]">
                        ₹{Number(rt.tempoFare || 0).toLocaleString('en-IN')}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-right">
                        <Link
                          to={`/routes/${rt.slug}`}
                          className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[10px] bg-[#0F2744] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#1B4978]"
                        >
                          View &amp; Book <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div>
            <h2 className="mb-5 text-2xl font-extrabold tracking-tight text-[#0F2744]">
              Active Service Hubs
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {cities.map((c) => (
                <Link
                  key={c.id}
                  to={`/city/${c.slug}`}
                  className="rounded-[10px] border border-slate-200/80 border-t-4 border-t-[#0F2744] bg-white p-5 shadow-[0_6px_18px_rgba(15,39,68,0.08)] transition hover:-translate-y-0.5 hover:border-[#1B4978]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="inline-flex items-center gap-1.5 font-bold text-[#0F2744]">
                      <MapPin className="h-4 w-4 text-[#C8962E]" />
                      {c.name}
                    </h3>
                    <span className="text-xs font-bold text-[#1B4978]">{c.cabsAvailable}</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">{c.state}</p>
                  <p className="mt-2 text-xs text-slate-600">{c.tagline}</p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
