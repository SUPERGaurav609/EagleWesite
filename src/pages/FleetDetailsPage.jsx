import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Users, Briefcase, Fuel, Settings2, CheckCircle2, ArrowLeft } from 'lucide-react';
import SeoHead from '../components/seo/SeoHead';
import BookingWidget from '../components/booking/BookingWidget';
import { fleetService } from '../services/fleetService';
import { useSiteSettings } from '../context/SiteSettingsContext';

export default function FleetDetailsPage() {
  const { slug } = useParams();
  const { siteSettings } = useSiteSettings();
  const [vehicle, setVehicle] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fleetService
      .getFleetBySlug(slug)
      .then((r) => setVehicle(r?.data || null))
      .catch(() => setVehicle(null))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return <div className="py-20 text-center text-slate-500">Loading vehicle details...</div>;
  }

  if (!vehicle) {
    return (
      <div className="py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-[#0F2744]">Vehicle Not Found</h1>
        <Link to="/fleet" className="btn-primary mt-5">
          Back to Fleet
        </Link>
      </div>
    );
  }

  return (
    <>
      <SeoHead
        title={`${vehicle.name} (${vehicle.category}) Rental Tariff | ${siteSettings.brandName}`}
        description={vehicle.description}
        ogImage={vehicle.imageUrl}
      />

      <section className="py-12">
        <div className="mx-auto max-w-7xl space-y-12 px-4 sm:px-6 lg:px-8">
          <Link to="/fleet" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F2744] hover:text-[#C8962E]">
            <ArrowLeft className="h-4 w-4" /> Back to All Vehicles
          </Link>

          <div className="grid gap-10 lg:grid-cols-2">
            <div className="overflow-hidden rounded-3xl bg-slate-100 shadow-card">
              <img src={vehicle.imageUrl} alt={vehicle.imageAlt} className="h-80 w-full object-cover sm:h-[420px]" />
            </div>

            <div className="card-surface p-6 sm:p-8">
              <span className="rounded-full bg-[#0F2744] px-3 py-1 text-xs font-bold text-[#C8962E]">
                {vehicle.category}
              </span>
              <h1 className="mt-3 font-display text-3xl font-extrabold text-[#0F2744]">{vehicle.name}</h1>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{vehicle.description}</p>

              <div className="mt-6 grid grid-cols-2 gap-4 rounded-2xl bg-slate-50 p-4 text-sm">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-[#C8962E]" /> {vehicle.seats} Passengers
                </div>
                <div className="flex items-center gap-2">
                  <Briefcase className="h-4 w-4 text-[#C8962E]" /> {vehicle.luggageCapacity} Suitcases
                </div>
                <div className="flex items-center gap-2">
                  <Fuel className="h-4 w-4 text-[#C8962E]" /> {vehicle.fuelType}
                </div>
                <div className="flex items-center gap-2">
                  <Settings2 className="h-4 w-4 text-[#C8962E]" /> {vehicle.transmission} • {vehicle.ac ? 'AC' : 'Non-AC'}
                </div>
              </div>

              <div className="mt-6 grid grid-cols-3 gap-3 text-center">
                <div className="rounded-2xl border border-slate-200 p-3">
                  <span className="text-[11px] text-slate-500">Outstation</span>
                  <p className="font-display text-lg font-extrabold text-[#0F2744]">₹{vehicle.ratePerKm}/km</p>
                </div>
                <div className="rounded-2xl border border-slate-200 p-3">
                  <span className="text-[11px] text-slate-500">8Hr / 80Km</span>
                  <p className="font-display text-lg font-extrabold text-[#0F2744]">₹{vehicle.local8Hr80KmRate}</p>
                </div>
                <div className="rounded-2xl border border-slate-200 p-3">
                  <span className="text-[11px] text-slate-500">Driver Bata</span>
                  <p className="font-display text-lg font-extrabold text-[#0F2744]">₹{vehicle.driverAllowancePerDay}/day</p>
                </div>
              </div>

              <ul className="mt-6 grid grid-cols-2 gap-2 text-xs text-slate-700">
                {vehicle.features?.map((f) => (
                  <li key={f} className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" /> {f}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div>
            <h2 className="mb-4 font-display text-2xl font-extrabold text-[#0F2744]">
              Reserve {vehicle.name} ({vehicle.category})
            </h2>
            <BookingWidget preselectedCategory={vehicle.category} />
          </div>
        </div>
      </section>
    </>
  );
}
