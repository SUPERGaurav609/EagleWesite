import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Car,
  Clock,
  Route as RouteIcon,
  MapPin,
  CheckCircle2,
  X,
  Calendar,
  User,
  Phone,
  MessageCircle,
} from 'lucide-react';
import SeoHead from '../components/seo/SeoHead';
import { routeService } from '../services/routeService';
import { fleetService } from '../services/fleetService';
import { bookingService } from '../services/bookingService';
import { buildBookingWhatsAppPayload } from '../services/notificationHooks';
import { useSiteSettings } from '../context/SiteSettingsContext';

export default function RouteDetailsPage() {
  const { slug } = useParams();
  const { siteSettings } = useSiteSettings();
  const [route, setRoute] = useState(null);
  const [fleet, setFleet] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [form, setForm] = useState({
    pickupDate: '',
    pickupTime: '09:00',
    customerName: '',
    customerMobile: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(null);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      routeService.getRouteBySlug(slug).catch(() => null),
      fleetService.getFleet().catch(() => null),
    ])
      .then(([rRes, fRes]) => {
        setRoute(rRes?.data || null);
        setFleet(fRes?.data || []);
      })
      .finally(() => setLoading(false));
  }, [slug]);

  const handleBook = async (e) => {
    e.preventDefault();
    if (!selectedVehicle || !route) return;
    setError('');
    if (!form.customerName.trim() || form.customerMobile.trim().length < 10) {
      setError('Please enter your name and valid 10-digit mobile number.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await bookingService.createBooking({
        serviceType: 'outstation',
        vehicleCategory: `${selectedVehicle.type} - ${selectedVehicle.name}`,
        pickupLocation: route.origin,
        dropLocation: route.destination,
        pickupDate: form.pickupDate,
        pickupTime: form.pickupTime,
        customerName: form.customerName.trim(),
        customerMobile: form.customerMobile.trim(),
        additionalRequirements: `Route: ${route.origin} to ${route.destination} (${route.distanceKm} km)`,
        estimatedFare: selectedVehicle.price,
        payableAmount: selectedVehicle.price,
      });
      setSuccess(res?.data || { bookingRef: 'EC-CONFIRMED' });
    } catch (err) {
      setError(err?.message || 'Booking failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-20 text-center text-sm text-slate-500">
        Loading route details...
      </div>
    );
  }

  if (!route) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-[#0F2744]">Route Not Found</h1>
        <Link to="/" className="btn-primary mt-5">
          Back to Home
        </Link>
      </div>
    );
  }

  return (
    <>
      <SeoHead
        title={`${route.origin} to ${route.destination} Cab | ${siteSettings.brandName}`}
        description={route.description || `Book ${route.origin} to ${route.destination} cab with transparent fares.`}
      />

      <section
        className="bg-[#0F2744] py-14 text-white"
        style={{ fontFamily: "'Roboto Variable', 'Roboto', system-ui, sans-serif" }}
      >
        <div className="mx-auto max-w-[1400px] px-4 text-center sm:px-6 lg:px-8">
          <Link
            to={`/city/${route.citySlug}`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C8962E] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to {route.city} Routes
          </Link>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-4 text-xs font-semibold text-[#DFB04C]">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4" /> {route.city}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <RouteIcon className="h-4 w-4" /> {route.distanceKm} km
            </span>
            {route.estimatedDuration && (
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4" /> {route.estimatedDuration}
              </span>
            )}
          </div>

          <h1 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
            {route.origin} to {route.destination} Cab
          </h1>
          {route.description && (
            <p className="mx-auto mt-2.5 max-w-2xl text-sm text-slate-200">{route.description}</p>
          )}
        </div>
      </section>

      <section
        className="w-full bg-[#F8FAFC] py-12"
        style={{ fontFamily: "'Roboto Variable', 'Roboto', system-ui, sans-serif" }}
      >
        <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Available Vehicles &amp; <span className="text-[#1B4978]">Fixed Fares</span>
            </h2>
            <p className="mt-1.5 text-sm text-slate-500">
              Choose your preferred vehicle for {route.origin} → {route.destination} ({route.distanceKm} km).
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {(route.vehiclePrices || []).map((vp, idx) => {
              const vpName = (vp.name || '').toLowerCase().trim();
              const vpType = (vp.type || '').toLowerCase().trim();
              const matched =
                fleet.find(
                  (v) => (v.title || v.name || '').toLowerCase().trim() === vpName
                ) ||
                fleet.find((v) => {
                  const fn = (v.title || v.name || '').toLowerCase().trim();
                  return vpName && fn && (fn.includes(vpName) || vpName.includes(fn));
                }) ||
                fleet.find(
                  (v) =>
                    (v.type || v.category || '').toLowerCase().trim() === vpType ||
                    (vpType.includes('tempo') && (v.title || v.name || '').toLowerCase().includes('tempo'))
                );
              const imgSrc = vp.imageUrl || matched?.imageUrl || '';
              return (
              <div
                key={`${vp.type}-${idx}`}
                className="flex flex-col justify-between overflow-hidden rounded-[10px] border border-slate-200/80 border-t-4 border-t-[#0F2744] bg-white shadow-[0_8px_24px_rgba(15,39,68,0.08)] transition duration-200 hover:-translate-y-1 hover:shadow-[0_14px_34px_rgba(15,39,68,0.14)]"
              >
                {imgSrc && (
                  <div className="border-b border-slate-100 bg-slate-50 p-3">
                    <img
                      src={imgSrc}
                      alt={vp.name}
                      className="h-36 w-full rounded-[10px] bg-white object-contain"
                    />
                  </div>
                )}
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <span className="inline-block rounded-[10px] bg-[#EDF3FA] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#1B4978]">
                      {vp.type}
                    </span>
                    <div className="mt-2.5 flex items-center gap-2.5">
                      {!imgSrc && (
                        <div className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-[#0F2744] text-[#C8962E]">
                          <Car className="h-5 w-5" />
                        </div>
                      )}
                      <h3 className="text-base font-extrabold text-[#0F2744]">{vp.name}</h3>
                    </div>
                    <p className="mt-3 text-xs text-slate-500">Fixed One-Way Fare</p>
                    <p className="text-2xl font-extrabold text-[#1B4978]">
                      ₹{Number(vp.price || 0).toLocaleString('en-IN')}
                    </p>
                    <ul className="mt-3 space-y-1.5 text-xs text-slate-600">
                      <li className="flex items-center gap-1.5">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> Verified AC Chauffeur
                      </li>
                      <li className="flex items-center gap-1.5">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> Door-to-Door Pickup
                      </li>
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setError('');
                      setSuccess(null);
                      setSelectedVehicle(vp);
                    }}
                    className="mt-5 w-full rounded-[10px] bg-gradient-to-r from-[#0F2744] to-[#1B4978] py-2.5 text-xs font-bold text-white shadow-[0_6px_16px_rgba(15,39,68,0.22)] transition hover:brightness-110"
                  >
                    Book Now
                  </button>
                </div>
              </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Booking Modal */}
      {selectedVehicle &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] !m-0 flex items-center justify-center bg-[#0F2744]/65 p-4 backdrop-blur-[2px]"
            style={{ fontFamily: "'Roboto Variable', 'Roboto', system-ui, sans-serif" }}
            onClick={() => setSelectedVehicle(null)}
          >
            <div
              className="w-full max-w-md rounded-[8px] border border-slate-200 border-t-4 border-t-[#0F2744] bg-white shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
                <div>
                  <h3 className="text-base font-extrabold text-[#0F2744]">
                    {route.origin} → {route.destination}
                  </h3>
                  <p className="text-xs font-semibold text-[#1B4978]">
                    {selectedVehicle.type} ({selectedVehicle.name}) • ₹
                    {Number(selectedVehicle.price).toLocaleString('en-IN')}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedVehicle(null)}
                  className="rounded-[10px] border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="p-6">
                {success ? (
                  <div className="rounded-[10px] border border-emerald-200 bg-emerald-50 p-5 text-center">
                    <CheckCircle2 className="mx-auto h-9 w-9 text-emerald-600" />
                    <h4 className="mt-2 text-base font-extrabold text-emerald-900">
                      Booking Submitted!
                    </h4>
                    <p className="mt-1 text-sm text-emerald-800">
                      Booking ID: <strong className="font-mono">{success.bookingRef}</strong>
                    </p>
                    <a
                      href={buildBookingWhatsAppPayload(
                        {
                          ...success,
                          serviceType: 'outstation',
                          vehicleCategory: `${selectedVehicle.type} - ${selectedVehicle.name}`,
                          pickupLocation: route.origin,
                          dropLocation: route.destination,
                          pickupDate: form.pickupDate,
                          pickupTime: form.pickupTime,
                          customerName: form.customerName,
                          customerMobile: form.customerMobile,
                          payableAmount: selectedVehicle.price,
                        },
                        siteSettings
                      ).waLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-[10px] bg-[#22C55E] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#16A34A]"
                    >
                      <MessageCircle className="h-4 w-4" />
                      Send on WhatsApp
                    </a>
                    <Link
                      to={`/booking-status?ref=${success.bookingRef}`}
                      className="mt-2.5 inline-block rounded-[10px] bg-[#0F2744] px-5 py-2 text-xs font-bold text-white"
                    >
                      Track Booking Status →
                    </Link>
                  </div>
                ) : (
                  <form onSubmit={handleBook} className="space-y-3.5">
                    {error && (
                      <div className="rounded border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
                        {error}
                      </div>
                    )}
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
                          Date *
                        </label>
                        <div className="relative">
                          <Calendar className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#1B4978]" />
                          <input
                            type="date"
                            value={form.pickupDate}
                            onChange={(e) => setForm((p) => ({ ...p, pickupDate: e.target.value }))}
                            className="input-field !rounded-[10px] !pl-9"
                            required
                          />
                        </div>
                      </div>
                      <div>
                        <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
                          Time *
                        </label>
                        <div className="relative">
                          <Clock className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#1B4978]" />
                          <input
                            type="time"
                            value={form.pickupTime}
                            onChange={(e) => setForm((p) => ({ ...p, pickupTime: e.target.value }))}
                            className="input-field !rounded-[10px] !pl-9"
                            required
                          />
                        </div>
                      </div>
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
                        Full Name *
                      </label>
                      <div className="relative">
                        <User className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#1B4978]" />
                        <input
                          type="text"
                          placeholder="Your name"
                          value={form.customerName}
                          onChange={(e) => setForm((p) => ({ ...p, customerName: e.target.value }))}
                          className="input-field !rounded-[10px] !pl-9"
                          required
                        />
                      </div>
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
                        Mobile Number *
                      </label>
                      <div className="relative">
                        <Phone className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#1B4978]" />
                        <input
                          type="tel"
                          placeholder="10-digit mobile"
                          value={form.customerMobile}
                          onChange={(e) => setForm((p) => ({ ...p, customerMobile: e.target.value }))}
                          className="input-field !rounded-[10px] !pl-9"
                          required
                        />
                      </div>
                    </div>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full rounded-[10px] bg-gradient-to-r from-[#0F2744] to-[#1B4978] py-3 text-xs font-bold text-white shadow-md hover:brightness-110"
                    >
                      {submitting
                        ? 'Confirming...'
                        : `Confirm Booking — ₹${Number(selectedVehicle.price).toLocaleString('en-IN')}`}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
