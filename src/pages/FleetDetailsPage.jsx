import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Users,
  Briefcase,
  Fuel,
  Settings2,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  Clock,
  Phone,
  IndianRupee,
} from 'lucide-react';
import SeoHead from '../components/seo/SeoHead';
import BookingWidget from '../components/booking/BookingWidget';
import { fleetService } from '../services/fleetService';
import { useSiteSettings } from '../context/SiteSettingsContext';

export default function FleetDetailsPage() {
  const { slug } = useParams();
  const { siteSettings } = useSiteSettings();
  const [vehicle, setVehicle] = useState(null);
  const [otherFleet, setOtherFleet] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    fleetService
      .getFleetBySlug(slug)
      .then((r) => setVehicle(r?.data || null))
      .catch(() => setVehicle(null))
      .finally(() => setLoading(false));

    fleetService.getFleet().then((r) => {
      const list = (r?.data || []).filter((f) => f.isActive !== false && f.slug !== slug);
      setOtherFleet(list.slice(0, 3));
    });
  }, [slug]);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-20 text-center text-sm text-slate-500">
        Loading vehicle details...
      </div>
    );
  }

  if (!vehicle) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="text-2xl font-semibold text-[#0F2744]">Vehicle Not Found</h1>
        <Link
          to="/fleet"
          className="mt-5 inline-flex items-center gap-2 rounded-[10px] bg-[#0F2744] px-5 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-[#1B4978]"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Fleet
        </Link>
      </div>
    );
  }

  const telHref = `tel:${(siteSettings.phone || '+919876543210').replace(/\s+/g, '')}`;

  return (
    <>
      <SeoHead
        title={`${vehicle.name} (${vehicle.category}) Rental Tariff | ${siteSettings.brandName}`}
        description={vehicle.description}
        ogImage={vehicle.imageUrl}
      />

      {/* 1. Top Header Banner (No slider, aligned with max-w-[1400px] navbar) */}
      <section className="bg-gradient-to-r from-[#09192D] via-[#0F2744] to-[#1B4978] py-12 text-white sm:py-14">
        <div className="mx-auto w-full max-w-[1400px] px-4 sm:px-6 lg:px-8">
          <Link
            to="/fleet"
            className="inline-flex items-center gap-1.5 rounded-[10px] border border-white/25 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-sm transition hover:bg-white/20"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to All Vehicles
          </Link>

          <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="inline-block rounded-[10px] bg-[#C8962E] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-950">
                {vehicle.category}
              </span>
              <h1 className="mt-2.5 text-3xl font-semibold tracking-tight text-white drop-shadow-sm sm:text-4xl">
                {vehicle.name}
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-slate-100">
                {vehicle.seats} Seater • {vehicle.luggageCapacity} Suitcases • {vehicle.fuelType} •{' '}
                {vehicle.transmission} ({vehicle.ac ? 'AC' : 'Non-AC'})
              </p>
            </div>

            <div className="rounded-[10px] border border-white/20 bg-white/10 px-5 py-3 backdrop-blur-sm">
              <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#DFB04C]">
                Outstation Tariff
              </span>
              <span className="text-2xl font-bold text-white">₹{vehicle.ratePerKm}/km</span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Two-Column Layout: Left Details + Right Sticky Booking Card (aligned with max-w-[1400px] navbar) */}
      <section className="w-full bg-[#F8FAFC] py-12">
        <div className="mx-auto w-full max-w-[1400px] px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_370px] lg:items-start xl:grid-cols-[minmax(0,1fr)_390px]">
            {/* LEFT SCROLLABLE COLUMN */}
            <div className="min-w-0 space-y-6">
              {/* Vehicle Showcase Card */}
              <div className="overflow-hidden rounded-[10px] border border-slate-200/80 border-t-4 border-t-[#0F2744] bg-white p-5 shadow-[0_10px_32px_rgba(15,39,68,0.10)] sm:p-7">
                <div className="relative overflow-hidden rounded-[10px] bg-slate-100">
                  <img
                    src={vehicle.imageUrl}
                    alt={vehicle.imageAlt}
                    className="h-64 w-full object-cover sm:h-[400px]"
                  />
                  <span className="absolute left-3 top-3 rounded-[10px] bg-[#0F2744]/95 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#C8962E] shadow-sm">
                    {vehicle.category}
                  </span>
                  <span className="absolute right-3 top-3 rounded-[10px] bg-white/95 px-3 py-1 text-xs font-bold text-[#0F2744] shadow-sm">
                    ₹{vehicle.ratePerKm}/km
                  </span>
                </div>

                <div className="mt-6">
                  <h2 className="text-2xl font-semibold text-[#0F2744]">{vehicle.name}</h2>
                  <span className="mt-2 block h-1 w-12 rounded-full bg-[#C8962E]" />
                  <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-[15px]">
                    {vehicle.description}
                  </p>
                </div>
              </div>

              {/* Specifications & Transparent Tariff Breakdown */}
              <div className="rounded-[10px] border border-slate-200/80 bg-white p-5 shadow-[0_8px_28px_rgba(15,39,68,0.08)] sm:p-7">
                <h2 className="text-xl font-semibold text-[#0F2744]">
                  Specifications &amp; <span className="text-[#1B4978]">Transparent Tariff</span>
                </h2>
                <span className="mt-2 block h-1 w-12 rounded-full bg-[#C8962E]" />

                {/* 4 Tariff Cards */}
                <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
                  <div className="rounded-[10px] border border-slate-200/80 bg-[#F8FAFC] p-4 text-center shadow-[0_4px_14px_rgba(15,39,68,0.06)]">
                    <span className="text-[11px] font-medium text-slate-500">Outstation Rate</span>
                    <p className="mt-1 text-xl font-bold text-[#0F2744]">₹{vehicle.ratePerKm}/km</p>
                  </div>
                  <div className="rounded-[10px] border border-slate-200/80 bg-[#F8FAFC] p-4 text-center shadow-[0_4px_14px_rgba(15,39,68,0.06)]">
                    <span className="text-[11px] font-medium text-slate-500">Base Fare</span>
                    <p className="mt-1 text-xl font-bold text-[#0F2744]">
                      ₹{Number(vehicle.baseFare || 0).toLocaleString('en-IN')}
                    </p>
                  </div>
                  <div className="rounded-[10px] border border-slate-200/80 bg-[#F8FAFC] p-4 text-center shadow-[0_4px_14px_rgba(15,39,68,0.06)]">
                    <span className="text-[11px] font-medium text-slate-500">Local 8Hr / 80Km</span>
                    <p className="mt-1 text-xl font-bold text-[#0F2744]">
                      ₹{Number(vehicle.local8Hr80KmRate || 0).toLocaleString('en-IN')}
                    </p>
                  </div>
                  <div className="rounded-[10px] border border-slate-200/80 bg-[#F8FAFC] p-4 text-center shadow-[0_4px_14px_rgba(15,39,68,0.06)]">
                    <span className="text-[11px] font-medium text-slate-500">Driver Allowance</span>
                    <p className="mt-1 text-xl font-bold text-[#0F2744]">
                      ₹{vehicle.driverAllowancePerDay}/day
                    </p>
                  </div>
                </div>

                {/* 4 Spec Tiles */}
                <div className="mt-6 grid grid-cols-2 gap-3.5 sm:grid-cols-4">
                  <div className="flex items-center gap-3 rounded-[10px] border border-slate-200/70 bg-white p-3.5 shadow-[0_3px_12px_rgba(15,39,68,0.05)]">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#EDF3FA] text-[#1B4978]">
                      <Users className="h-4 w-4" />
                    </span>
                    <div>
                      <span className="block text-[10px] font-semibold uppercase text-slate-400">
                        Capacity
                      </span>
                      <span className="text-xs font-semibold text-slate-800">
                        {vehicle.seats} Passengers
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 rounded-[10px] border border-slate-200/70 bg-white p-3.5 shadow-[0_3px_12px_rgba(15,39,68,0.05)]">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#EDF3FA] text-[#1B4978]">
                      <Briefcase className="h-4 w-4" />
                    </span>
                    <div>
                      <span className="block text-[10px] font-semibold uppercase text-slate-400">
                        Luggage
                      </span>
                      <span className="text-xs font-semibold text-slate-800">
                        {vehicle.luggageCapacity} Suitcases
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 rounded-[10px] border border-slate-200/70 bg-white p-3.5 shadow-[0_3px_12px_rgba(15,39,68,0.05)]">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#EDF3FA] text-[#1B4978]">
                      <Fuel className="h-4 w-4" />
                    </span>
                    <div>
                      <span className="block text-[10px] font-semibold uppercase text-slate-400">
                        Fuel Type
                      </span>
                      <span className="text-xs font-semibold text-slate-800">
                        {vehicle.fuelType}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 rounded-[10px] border border-slate-200/70 bg-white p-3.5 shadow-[0_3px_12px_rgba(15,39,68,0.05)]">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#EDF3FA] text-[#1B4978]">
                      <Settings2 className="h-4 w-4" />
                    </span>
                    <div>
                      <span className="block text-[10px] font-semibold uppercase text-slate-400">
                        Comfort
                      </span>
                      <span className="text-xs font-semibold text-slate-800">
                        {vehicle.transmission} • {vehicle.ac ? 'AC' : 'Non-AC'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Included Features & Service Guarantees */}
              <div className="rounded-[10px] border border-slate-200/80 bg-white p-5 shadow-[0_8px_28px_rgba(15,39,68,0.08)] sm:p-7">
                <h2 className="text-xl font-semibold text-[#0F2744]">
                  Features &amp; <span className="text-[#1B4978]">Safety Guarantees</span>
                </h2>
                <span className="mt-2 block h-1 w-12 rounded-full bg-[#C8962E]" />

                <ul className="mt-5 grid gap-3 sm:grid-cols-2 md:grid-cols-3">
                  {vehicle.features?.map((f) => (
                    <li
                      key={f}
                      className="flex items-center gap-2 rounded-[10px] border border-slate-200/70 bg-[#F8FAFC] px-3.5 py-2.5 text-xs font-semibold text-slate-700"
                    >
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#1B4978]" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-6 grid gap-3 border-t border-slate-100 pt-5 sm:grid-cols-3">
                  <div className="flex items-center gap-2.5 text-xs font-medium text-slate-600">
                    <ShieldCheck className="h-4 w-4 shrink-0 text-[#1B4978]" />
                    Police-Verified Chauffeur
                  </div>
                  <div className="flex items-center gap-2.5 text-xs font-medium text-slate-600">
                    <Clock className="h-4 w-4 shrink-0 text-[#1B4978]" />
                    24x7 Punctual Dispatch
                  </div>
                  <div className="flex items-center gap-2.5 text-xs font-medium text-slate-600">
                    <IndianRupee className="h-4 w-4 shrink-0 text-[#1B4978]" />
                    GST Invoice Included
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-[10px] bg-[#EDF3FA] px-4 py-3.5">
                  <p className="text-xs font-semibold text-[#0F2744]">
                    Need custom multi-day group pricing for {vehicle.name}?
                  </p>
                  <a
                    href={telHref}
                    className="inline-flex items-center gap-2 rounded-[10px] bg-[#0F2744] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#1B4978]"
                  >
                    <Phone className="h-3.5 w-3.5" /> Call {siteSettings.phone}
                  </a>
                </div>
              </div>

              {/* Other Vehicles in Our Fleet */}
              {otherFleet.length > 0 && (
                <div className="rounded-[10px] border border-slate-200/80 bg-white p-5 shadow-[0_8px_28px_rgba(15,39,68,0.08)] sm:p-7">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="text-xl font-semibold text-[#0F2744]">
                        Explore More <span className="text-[#1B4978]">Vehicles</span>
                      </h2>
                      <span className="mt-2 block h-1 w-12 rounded-full bg-[#C8962E]" />
                    </div>
                    <Link
                      to="/fleet"
                      className="inline-flex items-center gap-1.5 rounded-[10px] border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-[#0F2744] transition hover:border-[#1B4978] hover:text-[#1B4978]"
                    >
                      View All <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>

                  <div className="mt-6 grid gap-5 md:grid-cols-3">
                    {otherFleet.map((item) => (
                      <div
                        key={item.id}
                        className="group flex flex-col justify-between overflow-hidden rounded-[10px] border border-slate-200/80 bg-white shadow-[0_6px_22px_rgba(15,39,68,0.08)] transition duration-200 hover:-translate-y-0.5 hover:border-[#1B4978]/40 hover:shadow-[0_12px_28px_rgba(15,39,68,0.15)]"
                      >
                        <div>
                          <div className="relative h-40 overflow-hidden bg-slate-100">
                            <img
                              src={item.imageUrl}
                              alt={item.imageAlt}
                              className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                            />
                            <span className="absolute right-2.5 top-2.5 rounded-[10px] bg-white/95 px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#0F2744] shadow-sm">
                              {item.category}
                            </span>
                          </div>
                          <div className="p-4">
                            <h3 className="text-base font-semibold text-[#0F2744]">{item.name}</h3>
                            <p className="mt-1 text-xs text-slate-500">
                              <span className="font-bold text-[#1B4978]">₹{item.ratePerKm}</span>/km •{' '}
                              {item.seats} Seats
                            </p>
                          </div>
                        </div>
                        <div className="px-4 pb-4">
                          <Link
                            to={`/fleet/${item.slug}`}
                            className="inline-flex w-full items-center justify-center gap-1.5 rounded-[10px] bg-[#0F2744] py-2 text-xs font-semibold text-white transition hover:bg-[#1B4978]"
                          >
                            Details &amp; Book <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* RIGHT STICKY BOOKING FORM */}
            <aside className="min-w-0 lg:sticky lg:top-20 lg:self-start">
              <BookingWidget variant="sidebar" preselectedCategory={vehicle.category} />
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
