import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  ArrowRight,
  X,
  MapPin,
  Route,
  Calendar,
  Clock,
  User,
  Phone,
  Car,
  MessageCircle,
} from 'lucide-react';
import { bookingService } from '../../services/bookingService';
import { buildBookingWhatsAppPayload } from '../../services/notificationHooks';
import { useSiteSettings } from '../../context/SiteSettingsContext';

/**
 * Simplified FleetCard (image, title, price/km, message, features).
 * Clicking opens a booking modal via Portal with auto-filled vehicle title
 * and live distance (km) × pricePerKm calculation synced to /api/bookings.
 */
export default function FleetCard({ item }) {
  const { siteSettings } = useSiteSettings();
  const title = item.title || item.name || 'Vehicle';
  const vehicleType = item.type || item.category || '';
  const pricePerKm = Number(item.pricePerKm ?? item.ratePerKm ?? 0);
  const message = item.message || item.description || '';
  const features = Array.isArray(item.features) ? item.features : [];

  const [isOpen, setIsOpen] = useState(false);
  const [form, setForm] = useState({
    pickupLocation: '',
    dropLocation: '',
    distanceKm: '',
    pickupDate: '',
    pickupTime: '09:00',
    customerName: '',
    customerMobile: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(null);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  const distance = Number(form.distanceKm) || 0;
  const totalFare = distance > 0 ? Math.round(distance * pricePerKm) : 0;

  const openModal = () => {
    setError('');
    setSuccess(null);
    setIsOpen(true);
  };

  const closeModal = () => {
    setIsOpen(false);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.pickupLocation.trim() || !form.dropLocation.trim()) {
      setError('Please enter pickup and drop locations.');
      return;
    }
    if (distance <= 0) {
      setError('Please enter distance (km) to calculate fare.');
      return;
    }
    if (!form.customerName.trim() || form.customerMobile.trim().length < 10) {
      setError('Please enter your name and valid 10-digit mobile number.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await bookingService.createBooking({
        serviceType: 'fleet',
        vehicleCategory: title,
        pickupLocation: form.pickupLocation.trim(),
        dropLocation: form.dropLocation.trim(),
        pickupDate: form.pickupDate,
        pickupTime: form.pickupTime,
        customerName: form.customerName.trim(),
        customerMobile: form.customerMobile.trim(),
        additionalRequirements: `Vehicle: ${title} | Distance: ${distance} km @ ₹${pricePerKm}/km`,
        estimatedFare: totalFare,
        payableAmount: totalFare,
      });
      setSuccess(res?.data || { bookingRef: 'EC-CONFIRMED' });
    } catch (err) {
      setError(err?.message || 'Booking failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <div
        onClick={openModal}
        className="group flex h-full cursor-pointer flex-col overflow-hidden rounded-[10px] border border-slate-200/80 bg-white shadow-[0_8px_28px_rgba(15,39,68,0.10)] transition duration-200 hover:-translate-y-1 hover:border-[#1B4978]/40 hover:shadow-[0_16px_38px_rgba(15,39,68,0.16)]"
      >
        <div className="relative h-52 overflow-hidden bg-slate-100">
          <img
            src={item.imageUrl}
            alt={title}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
          {vehicleType && (
            <span className="absolute left-3 top-3 rounded-[10px] bg-[#0F2744]/95 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#C8962E] shadow-sm">
              {vehicleType}
            </span>
          )}
        </div>

        <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
          <div>
            <h3 className="text-lg font-semibold text-[#0F2744] transition group-hover:text-[#1B4978] sm:text-xl">
              {title}
            </h3>
            {message && (
              <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
                {message}
              </p>
            )}

            <ul className="mt-4 grid grid-cols-2 gap-2 text-xs text-slate-600">
              {features.slice(0, 4).map((feat) => (
                <li key={feat} className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#1B4978]" />
                  <span className="truncate">{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs">
            <span className="font-bold text-[#1B4978]">₹{pricePerKm} / km</span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                openModal();
              }}
              className="inline-flex items-center gap-1.5 rounded-[10px] bg-gradient-to-r from-[#0F2744] to-[#1B4978] px-4 py-2.5 text-xs font-semibold text-white shadow-[0_6px_16px_rgba(15,39,68,0.22)] transition hover:brightness-110"
            >
              Book Now <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Booking Modal via Portal (escapes marquee transform stacking context) */}
      {isOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] !m-0 flex items-center justify-center bg-[#0F2744]/65 p-4 backdrop-blur-[2px]"
            style={{ fontFamily: "'Roboto Variable', 'Roboto', system-ui, sans-serif" }}
            onClick={closeModal}
          >
            <div
              className="no-scrollbar relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-[10px] border border-slate-200/80 border-t-4 border-t-[#0F2744] bg-white shadow-[0_24px_60px_rgba(15,39,68,0.35)]"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-[#EDF3FA] text-[#0F2744]">
                    <Car className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-extrabold text-[#0F2744]">Book {title}</h3>
                    <p className="text-xs font-semibold text-[#1B4978]">Rate: ₹{pricePerKm}/km</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={closeModal}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-[10px] border border-slate-200 text-slate-500 transition hover:bg-slate-100 hover:text-[#0F2744]"
                  aria-label="Close booking modal"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="p-6">
                {success ? (
                  <div className="rounded-[10px] border border-emerald-200 bg-emerald-50 p-6 text-center">
                    <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
                    <h4 className="mt-3 text-lg font-extrabold text-emerald-900">
                      Booking Submitted!
                    </h4>
                    <p className="mt-1 text-sm text-emerald-800">
                      Booking ID: <strong className="font-mono">{success.bookingRef}</strong>
                    </p>
                    <p className="mt-1 text-xs text-emerald-700">
                      Vehicle: <strong>{title}</strong> • {distance} km • Estimated Fare:{' '}
                      <strong>₹{totalFare.toLocaleString('en-IN')}</strong>
                    </p>
                    <div className="mt-5 flex flex-wrap justify-center gap-3">
                      <a
                        href={buildBookingWhatsAppPayload(
                          {
                            ...success,
                            serviceType: 'fleet',
                            vehicleCategory: title,
                            pickupLocation: form.pickupLocation,
                            dropLocation: form.dropLocation,
                            pickupDate: form.pickupDate,
                            pickupTime: form.pickupTime,
                            customerName: form.customerName,
                            customerMobile: form.customerMobile,
                            payableAmount: totalFare,
                          },
                          siteSettings
                        ).waLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex w-full items-center justify-center gap-1.5 rounded-[10px] bg-[#22C55E] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#16A34A]"
                      >
                        <MessageCircle className="h-4 w-4" />
                        Send on WhatsApp
                      </a>
                      <Link
                        to={`/booking-status?ref=${success.bookingRef}`}
                        onClick={closeModal}
                        className="rounded-[10px] bg-[#0F2744] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#1B4978]"
                      >
                        Track Booking Status →
                      </Link>
                      <button
                        type="button"
                        onClick={closeModal}
                        className="rounded-[10px] border border-[#0F2744] bg-white px-5 py-2.5 text-xs font-bold text-[#0F2744]"
                      >
                        Close
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Auto-filled vehicle preview strip */}
                    <div className="flex items-center gap-3 rounded-[10px] border border-slate-200 bg-slate-50 p-3">
                      <img
                        src={item.imageUrl}
                        alt={title}
                        className="h-14 w-20 shrink-0 rounded-[10px] bg-white object-contain"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-[#0F2744]">{title}</p>
                        {message && (
                          <p className="line-clamp-1 text-[11px] text-slate-500">{message}</p>
                        )}
                      </div>
                    </div>

                    {error && (
                      <div className="rounded-[10px] border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-700">
                        {error}
                      </div>
                    )}

                    <div className="grid gap-3.5 sm:grid-cols-2">
                      <div className="sm:col-span-2">
                        <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                          Selected Vehicle
                        </label>
                        <input
                          type="text"
                          value={title}
                          readOnly
                          className="input-field !rounded-[10px] bg-slate-100 font-semibold text-[#0F2744]"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                          Pickup Location *
                        </label>
                        <div className="relative">
                          <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#1B4978]" />
                          <input
                            type="text"
                            placeholder="Pickup city / address"
                            value={form.pickupLocation}
                            onChange={(e) => setForm((p) => ({ ...p, pickupLocation: e.target.value }))}
                            className="input-field !rounded-[10px] !pl-9"
                            required
                          />
                        </div>
                      </div>

                      <div>
                        <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                          Drop Location *
                        </label>
                        <div className="relative">
                          <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#C8962E]" />
                          <input
                            type="text"
                            placeholder="Drop city / address"
                            value={form.dropLocation}
                            onChange={(e) => setForm((p) => ({ ...p, dropLocation: e.target.value }))}
                            className="input-field !rounded-[10px] !pl-9"
                            required
                          />
                        </div>
                      </div>

                      <div className="sm:col-span-2">
                        <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                          Distance (km) *
                        </label>
                        <div className="relative">
                          <Route className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#1B4978]" />
                          <input
                            type="number"
                            min={1}
                            placeholder="Enter distance in km (e.g. 250)"
                            value={form.distanceKm}
                            onChange={(e) => setForm((p) => ({ ...p, distanceKm: e.target.value }))}
                            className="input-field !rounded-[10px] !pl-9"
                            required
                          />
                        </div>
                      </div>

                      <div>
                        <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                          Travel Date *
                        </label>
                        <div className="relative">
                          <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#1B4978]" />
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
                        <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                          Pickup Time *
                        </label>
                        <div className="relative">
                          <Clock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#1B4978]" />
                          <input
                            type="time"
                            value={form.pickupTime}
                            onChange={(e) => setForm((p) => ({ ...p, pickupTime: e.target.value }))}
                            className="input-field !rounded-[10px] !pl-9"
                            required
                          />
                        </div>
                      </div>

                      <div>
                        <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                          Full Name *
                        </label>
                        <div className="relative">
                          <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#1B4978]" />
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
                        <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                          Mobile Number *
                        </label>
                        <div className="relative">
                          <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#1B4978]" />
                          <input
                            type="tel"
                            placeholder="10-digit mobile number"
                            value={form.customerMobile}
                            onChange={(e) => setForm((p) => ({ ...p, customerMobile: e.target.value }))}
                            className="input-field !rounded-[10px] !pl-9"
                            required
                          />
                        </div>
                      </div>
                    </div>

                    {/* Live Fare Estimate */}
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-[#1B4978]/20 bg-[#EDF3FA]/70 px-4 py-3.5">
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                          {distance > 0
                            ? `${distance} km × ₹${pricePerKm}/km`
                            : 'Enter distance to see total fare'}
                        </p>
                        <p className="text-2xl font-extrabold text-[#0F2744]">
                          ₹{totalFare.toLocaleString('en-IN')}
                        </p>
                      </div>
                      <button
                        type="submit"
                        disabled={submitting}
                        className="inline-flex items-center gap-2 rounded-[10px] bg-gradient-to-r from-[#0F2744] to-[#1B4978] px-5 py-3 text-xs font-bold text-white shadow-[0_6px_16px_rgba(15,39,68,0.22)] transition hover:brightness-110 disabled:opacity-60"
                      >
                        {submitting ? 'Submitting...' : 'Confirm Booking'}
                      </button>
                    </div>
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
