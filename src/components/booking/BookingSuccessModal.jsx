import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { CheckCircle2, MessageCircle, X, ArrowRight, RotateCcw } from 'lucide-react';
import { buildBookingWhatsAppPayload } from '../../services/notificationHooks';
import { useSiteSettings } from '../../context/SiteSettingsContext';

export default function BookingSuccessModal({ booking, onClose, onBookAnother }) {
  const { siteSettings } = useSiteSettings();

  useEffect(() => {
    if (!booking) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [booking, onClose]);

  if (!booking) return null;

  const waPayload = buildBookingWhatsAppPayload(booking, siteSettings);
  const serviceLabel = booking.packageTitle
    ? booking.packageTitle
    : `${(booking.serviceType || 'CAB').toUpperCase()}${booking.vehicleCategory ? ` • ${booking.vehicleCategory}` : ''}`;

  return createPortal(
    <div
      className="fixed inset-0 z-[120] !m-0 flex items-center justify-center bg-[#0F2744]/65 p-4 backdrop-blur-[2px]"
      style={{ fontFamily: "'Roboto Variable', 'Roboto', system-ui, sans-serif" }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-[8px] border border-slate-200 border-t-4 border-t-[#0F2744] bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                Booking Confirmed Request
              </span>
              <h3 className="text-lg font-extrabold text-[#0F2744]">
                Ref: {booking.bookingRef}
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-[10px] border border-slate-200 p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-[#0F2744]"
            aria-label="Close popup"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6">
          <div className="flex items-center justify-between rounded-[10px] border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs">
            <span className="font-semibold text-amber-900">Booking Status</span>
            <span className="rounded-[10px] bg-amber-100 px-2 py-0.5 text-[10px] font-extrabold uppercase text-amber-800">
              {booking.status || 'pending'}
            </span>
          </div>

          <div className="mt-4 space-y-2.5 rounded-[10px] border border-slate-200/80 bg-[#F8FAFC] p-4 text-xs">
            <div className="flex items-start justify-between gap-3">
              <span className="text-slate-500">Service</span>
              <span className="text-right font-bold text-[#0F2744]">{serviceLabel}</span>
            </div>
            <div className="flex items-start justify-between gap-3">
              <span className="text-slate-500">Route</span>
              <span className="text-right font-bold text-[#0F2744]">
                {booking.pickupLocation}
                {booking.dropLocation ? ` → ${booking.dropLocation}` : ''}
              </span>
            </div>
            {(booking.pickupDate || booking.pickupTime) && (
              <div className="flex items-start justify-between gap-3">
                <span className="text-slate-500">Schedule</span>
                <span className="text-right font-bold text-[#0F2744]">
                  {booking.pickupDate || '-'} {booking.pickupTime ? `at ${booking.pickupTime}` : ''}
                </span>
              </div>
            )}
            <div className="flex items-start justify-between gap-3">
              <span className="text-slate-500">Customer</span>
              <span className="text-right font-bold text-[#0F2744]">
                {booking.customerName} ({booking.customerMobile})
              </span>
            </div>
            <div className="flex items-center justify-between gap-3 border-t border-slate-200 pt-2.5">
              <span className="font-semibold text-slate-600">Estimated Fare</span>
              <span className="text-base font-extrabold text-[#1B4978]">
                ₹{Number(booking.payableAmount || booking.estimatedFare || 0).toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          {/* WhatsApp CTA */}
          <a
            href={waPayload.waLink}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-[10px] bg-[#22C55E] px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#16A34A]"
          >
            <MessageCircle className="h-4 w-4" />
            Send Booking on WhatsApp
          </a>
          <p className="mt-2 text-center text-[11px] text-slate-500">
            Apni booking details direct hamare WhatsApp par bhej kar fast confirmation paayein.
          </p>

          {/* Footer actions */}
          <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs">
            <button
              type="button"
              onClick={onBookAnother || onClose}
              className="inline-flex items-center gap-1.5 font-semibold text-slate-600 hover:text-[#0F2744]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Book Another
            </button>
            <Link
              to={`/booking-status?ref=${booking.bookingRef}`}
              onClick={onClose}
              className="inline-flex items-center gap-1 font-bold text-[#1B4978] hover:underline"
            >
              Track Status <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
