import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { MapPin, ArrowLeft, ArrowRight, Clock, Route as RouteIcon } from 'lucide-react';
import SeoHead from '../components/seo/SeoHead';
import { routeService } from '../services/routeService';
import { useSiteSettings } from '../context/SiteSettingsContext';

export default function CityRoutesPage() {
  const { citySlug } = useParams();
  const { siteSettings } = useSiteSettings();
  const [city, setCity] = useState(null);
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);

  const cityName =
    city?.name ||
    (citySlug
      ? citySlug.charAt(0).toUpperCase() + citySlug.slice(1).replace(/-/g, ' ')
      : 'City');

  useEffect(() => {
    setLoading(true);
    Promise.all([
      routeService.getCityBySlug(citySlug).catch(() => null),
      routeService.getRoutes({ citySlug, active: true }).catch(() => null),
    ])
      .then(([cRes, rRes]) => {
        setCity(cRes?.data || null);
        setRoutes(rRes?.data || []);
      })
      .finally(() => setLoading(false));
  }, [citySlug]);

  return (
    <>
      <SeoHead
        title={`${cityName} Outstation Cab Routes & Fares | ${siteSettings.brandName}`}
        description={`Explore all outstation taxi routes from ${cityName} with transparent vehicle-wise pricing.`}
      />

      <section
        className="relative overflow-hidden bg-[#0F2744] py-14 text-white"
        style={{ fontFamily: "'Roboto Variable', 'Roboto', system-ui, sans-serif" }}
      >
        {city?.imageUrl && (
          <>
            <img
              src={city.imageUrl}
              alt={cityName}
              className="absolute inset-0 h-full w-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-[#09192D]/70" />
          </>
        )}
        <div className="relative z-10 mx-auto max-w-[1400px] px-4 text-center sm:px-6 lg:px-8">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C8962E] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Home
          </Link>
          <h1 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
            {cityName} Outstation <span className="text-[#C8962E]">Cab Routes</span>
          </h1>
          <p className="mx-auto mt-2 max-w-2xl text-sm text-slate-200">
            Select any route below to view all available vehicles (Sedan, MPV, SUV, Tempo Traveller) and fixed prices.
          </p>
        </div>
      </section>

      <section
        className="w-full bg-[#F8FAFC] py-12"
        style={{ fontFamily: "'Roboto Variable', 'Roboto', system-ui, sans-serif" }}
      >
        <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
          {loading ? (
            <p className="text-sm text-slate-500">Loading routes...</p>
          ) : routes.length === 0 ? (
            <div className="rounded-[10px] border border-slate-200 bg-white p-12 text-center shadow-[0_6px_22px_rgba(15,39,68,0.06)]">
              <RouteIcon className="mx-auto h-10 w-10 text-slate-300" />
              <p className="mt-3 text-sm font-semibold text-slate-600">
                No routes added yet for {cityName}.
              </p>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {routes.map((rt) => (
                <Link
                  key={rt.id}
                  to={`/routes/${rt.slug}`}
                  className="group flex flex-col justify-between rounded-[10px] border border-slate-200/80 border-t-4 border-t-[#0F2744] bg-white p-6 shadow-[0_8px_24px_rgba(15,39,68,0.08)] transition duration-200 hover:-translate-y-1 hover:border-[#1B4978] hover:shadow-[0_14px_34px_rgba(15,39,68,0.14)]"
                >
                  <div>
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#1B4978]">
                      <MapPin className="h-4 w-4 text-[#C8962E]" />
                      <span>{rt.city}</span>
                    </div>
                    <h2 className="mt-2 text-lg font-extrabold text-[#0F2744] group-hover:text-[#1B4978]">
                      {rt.origin} to {rt.destination} Cab
                    </h2>
                    <div className="mt-2 flex flex-wrap gap-3 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <RouteIcon className="h-3.5 w-3.5" /> {rt.distanceKm} km
                      </span>
                      {rt.estimatedDuration && (
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" /> {rt.estimatedDuration}
                        </span>
                      )}
                    </div>
                    {rt.description && (
                      <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-slate-600">
                        {rt.description}
                      </p>
                    )}
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                    <div>
                      <span className="block text-[10px] font-bold uppercase text-slate-400">
                        Starting From
                      </span>
                      <span className="text-lg font-extrabold text-[#1B4978]">
                        ₹{Number(rt.sedanFare || 0).toLocaleString('en-IN')}
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1.5 rounded-[10px] bg-[#0F2744] px-4 py-2 text-xs font-semibold text-white transition group-hover:bg-[#1B4978]">
                      View Prices <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}

          {/* City Blog / Travel Guide (from Rich Text Editor in /admin/cities) */}
          {city?.blogContent && (
            <article className="mt-10 rounded-[10px] border border-slate-200/80 border-t-4 border-t-[#0F2744] bg-white p-6 shadow-[0_8px_28px_rgba(15,39,68,0.08)] sm:p-8">
              <div
                className="text-sm leading-relaxed text-slate-700 [&_a]:text-[#1B4978] [&_a]:underline [&_h2]:mb-2 [&_h2]:mt-5 [&_h2]:text-xl [&_h2]:font-extrabold [&_h2]:text-[#0F2744] [&_h3]:mb-1.5 [&_h3]:mt-4 [&_h3]:text-base [&_h3]:font-bold [&_h3]:text-[#1B4978] [&_ol]:my-2 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:my-2 [&_ul]:my-2 [&_ul]:list-disc [&_ul]:pl-5"
                dangerouslySetInnerHTML={{ __html: city.blogContent }}
              />
            </article>
          )}
        </div>
      </section>
    </>
  );
}
