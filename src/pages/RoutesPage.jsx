import { useState, useEffect } from 'react';
import SeoHead from '../components/seo/SeoHead';
import BookingWidget from '../components/booking/BookingWidget';
import { routeService } from '../services/routeService';
import { seoService } from '../services/seoService';

export default function RoutesPage() {
  const [routes, setRoutes] = useState([]);
  const [cities, setCities] = useState([]);
  const [selectedRoute, setSelectedRoute] = useState(null);
  const [seoMeta, setSeoMeta] = useState(null);

  useEffect(() => {
    routeService.getRoutes().then((r) => setRoutes(r?.data || []));
    routeService.getDestinations().then((r) => setCities(r?.data || []));
    seoService.getSeoMetaByRoute('/routes').then((r) => setSeoMeta(r?.data || null));
  }, []);

  return (
    <>
      <SeoHead title={seoMeta?.title} description={seoMeta?.description} canonical={seoMeta?.canonical} />
      <section className="bg-[#0F2744] py-14 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#C8962E]">
            Fixed Intercity Estimates
          </span>
          <h1 className="mt-2 font-display text-3xl font-extrabold sm:text-4xl">
            Popular Outstation Routes & Cities
          </h1>
        </div>
      </section>

      <section className="py-12">
        <div className="mx-auto max-w-7xl space-y-12 px-4 sm:px-6 lg:px-8">
          <div className="card-surface overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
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
                  <tr key={rt.id} className="hover:bg-slate-50/70">
                    <td className="px-6 py-4">
                      <p className="font-display font-bold text-[#0F2744]">
                        {rt.origin} → {rt.destination}
                      </p>
                      <p className="text-xs text-slate-500">{rt.highwayInfo}</p>
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      {rt.distanceKm} km • {rt.estimatedDuration}
                    </td>
                    <td className="px-6 py-4 font-bold text-[#0F2744]">₹{rt.sedanFare.toLocaleString('en-IN')}</td>
                    <td className="px-6 py-4 font-bold text-[#0F2744]">₹{rt.suvFare.toLocaleString('en-IN')}</td>
                    <td className="px-6 py-4 font-bold text-[#0F2744]">₹{rt.tempoFare.toLocaleString('en-IN')}</td>
                    <td className="px-6 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedRoute({ origin: rt.origin, destination: rt.destination });
                          document.getElementById('booking-widget')?.scrollIntoView({ behavior: 'smooth' });
                        }}
                        className="btn-gold px-4 py-2 text-xs font-bold"
                      >
                        Book Route
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div>
            <h2 className="mb-4 font-display text-2xl font-extrabold text-[#0F2744]">Active Service Hubs</h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {cities.map((c) => (
                <div key={c.id} className="card-surface p-5">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display font-bold text-[#0F2744]">{c.name}</h3>
                    <span className="text-xs font-bold text-[#C8962E]">{c.cabsAvailable}</span>
                  </div>
                  <p className="text-xs text-slate-500">{c.state}</p>
                  <p className="mt-2 text-xs text-slate-600">{c.tagline}</p>
                </div>
              ))}
            </div>
          </div>

          <BookingWidget prefillRoute={selectedRoute} />
        </div>
      </section>
    </>
  );
}
