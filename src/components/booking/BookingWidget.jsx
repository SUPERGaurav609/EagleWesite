import { useState, useEffect } from 'react';
import {
  MapPin,
  Calendar,
  Clock,
  Users,
  Plane,
  Compass,
  Car,
  CheckCircle2,
  CreditCard,
  MessageCircle,
  Tag,
  ArrowRight,
  RotateCcw,
} from 'lucide-react';
import { VEHICLE_CATEGORIES } from '../../constants/schemas';
import { bookingService } from '../../services/bookingService';
import { packageService } from '../../services/packageService';
import { adminService } from '../../services/adminService';
import { paymentAdapter } from '../../services/paymentAdapter';
import { buildBookingWhatsAppPayload, buildBookingEmailPayload } from '../../services/notificationHooks';
import { useSiteSettings } from '../../context/SiteSettingsContext';
import { trackAnalyticsEvent } from '../../utils/seoUtils';

const SERVICE_TABS = [
  { id: 'outstation', label: 'Outstation', icon: MapPin },
  { id: 'local_taxi', label: 'Local Taxi', icon: Car },
  { id: 'packages', label: 'Packages', icon: Compass },
  { id: 'local', label: 'Local', icon: Clock },
  { id: 'airport', label: 'Airport', icon: Plane },
];

const INITIAL_FORM = {
  serviceType: 'outstation',
  tripSubType: 'one_way',
  pickupLocation: '',
  dropLocation: '',
  pickupDate: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
  pickupTime: '09:00',
  returnDate: '',
  passengers: 4,
  vehicleCategory: 'SEDAN',
  packageId: '',
  flightNumber: '',
  localPackageHours: '8 Hrs / 80 Km',
  customerName: '',
  customerMobile: '',
  customerEmail: '',
  additionalRequirements: '',
  promoCode: '',
};

export default function BookingWidget({ preselectedPackageId = '', preselectedCategory = '', prefillRoute = null }) {
  const { siteSettings } = useSiteSettings();
  const [form, setForm] = useState({
    ...INITIAL_FORM,
    serviceType: preselectedPackageId ? 'packages' : 'outstation',
    packageId: preselectedPackageId || '',
    vehicleCategory: preselectedCategory || 'SEDAN',
  });
  const [packages, setPackages] = useState([]);
  const [offers, setOffers] = useState([]);
  const [estimate, setEstimate] = useState(null);
  const [appliedOffer, setAppliedOffer] = useState(null);
  const [promoError, setPromoError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState(null);
  const [paymentProcessing, setPaymentProcessing] = useState(false);
  const [paymentReceipt, setPaymentReceipt] = useState(null);

  useEffect(() => {
    packageService.getPackages().then((res) => setPackages(res?.data || []));
    adminService.getOffers().then((res) => setOffers((res?.data || []).filter((o) => o.isActive)));
  }, []);

  useEffect(() => {
    if (prefillRoute) {
      setForm((prev) => ({
        ...prev,
        serviceType: 'outstation',
        pickupLocation: prefillRoute.origin,
        dropLocation: prefillRoute.destination,
      }));
    }
  }, [prefillRoute]);

  useEffect(() => {
    if (preselectedPackageId) {
      setForm((prev) => ({ ...prev, serviceType: 'packages', packageId: preselectedPackageId }));
    }
  }, [preselectedPackageId]);

  useEffect(() => {
    if (preselectedCategory) {
      setForm((prev) => ({ ...prev, vehicleCategory: preselectedCategory }));
    }
  }, [preselectedCategory]);

  // Live fare estimation
  useEffect(() => {
    const selectedPkg = packages.find((p) => p.id === form.packageId);
    bookingService
      .estimateFare({
        ...form,
        packageBasePrice: selectedPkg?.startingPackagePrice || 18999,
      })
      .then((res) => {
        if (res?.data) setEstimate(res.data);
      });
  }, [
    form.serviceType,
    form.tripSubType,
    form.vehicleCategory,
    form.localPackageHours,
    form.packageId,
    packages,
  ]);

  const discountAmount = (() => {
    if (!appliedOffer || !estimate) return 0;
    if (estimate.estimatedFare < appliedOffer.minBookingAmount) return 0;
    if (appliedOffer.discountType === 'percentage') {
      return Math.round((estimate.estimatedFare * appliedOffer.discountValue) / 100);
    }
    return appliedOffer.discountValue;
  })();

  const finalPayable = Math.max(0, (estimate?.estimatedFare || 0) - discountAmount);

  const handleApplyPromo = () => {
    setPromoError('');
    const code = form.promoCode.trim().toUpperCase();
    if (!code) {
      setAppliedOffer(null);
      return;
    }
    const found = offers.find((o) => o.code.toUpperCase() === code && o.isActive);
    if (!found) {
      setAppliedOffer(null);
      setPromoError('Invalid or expired promo code.');
      return;
    }
    if ((estimate?.estimatedFare || 0) < found.minBookingAmount) {
      setAppliedOffer(null);
      setPromoError(`Minimum booking of ₹${found.minBookingAmount} required for ${found.code}.`);
      return;
    }
    setAppliedOffer(found);
  };

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.pickupLocation.trim()) {
      return setError('Please enter a pickup location.');
    }
    if (form.serviceType !== 'local' && form.serviceType !== 'local_taxi' && !form.dropLocation.trim() && form.serviceType !== 'packages') {
      return setError('Please enter a drop location.');
    }
    if (!form.customerName.trim() || !form.customerMobile.trim() || !form.customerEmail.trim()) {
      return setError('Please fill in your Name, Mobile Number, and Email.');
    }

    setSubmitting(true);
    try {
      const res = await bookingService.createBooking({
        ...form,
        estimatedFare: estimate?.estimatedFare || 0,
        discountAmount,
        payableAmount: finalPayable,
        paymentStatus: 'unpaid',
      });
      const created = res.data;
      setConfirmedBooking(created);

      // Build pluggable notification payloads (WhatsApp + Email) & log in Admin Notifications
      const waPayload = buildBookingWhatsAppPayload(created, siteSettings);
      const emailPayload = buildBookingEmailPayload(created, siteSettings);
      await adminService.appendNotificationLog({
        channel: 'WhatsApp',
        recipient: waPayload.recipient,
        template: waPayload.template,
        summary: `Booking ${created.bookingRef} created for ${created.pickupDate} (${created.vehicleCategory}).`,
        status: 'queued_hook',
      });
      await adminService.appendNotificationLog({
        channel: 'Email',
        recipient: emailPayload.to,
        template: emailPayload.template,
        summary: emailPayload.subject,
        status: 'queued_hook',
      });
      trackAnalyticsEvent('booking_created', {
        booking_ref: created.bookingRef,
        service_type: created.serviceType,
        value: finalPayable,
      });
    } catch (err) {
      setError(err?.message || 'Unable to confirm booking right now.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSimulatedPayment = async (provider) => {
    if (!confirmedBooking) return;
    setPaymentProcessing(true);
    try {
      const orderRes = await paymentAdapter.createOrder({
        bookingId: confirmedBooking.id,
        bookingRef: confirmedBooking.bookingRef,
        amount: confirmedBooking.payableAmount,
        provider,
      });
      const verifyRes = await paymentAdapter.verifyPayment({
        bookingId: confirmedBooking.id,
        bookingRef: confirmedBooking.bookingRef,
        customerName: confirmedBooking.customerName,
        amount: confirmedBooking.payableAmount,
        provider,
        orderId: orderRes.data.orderId,
      });
      await bookingService.updateBookingStatus(confirmedBooking.id, {
        paymentStatus: 'paid',
        paymentProvider: provider,
        paymentRef: verifyRes.data.paymentId,
        status: 'confirmed',
      });
      const updated = {
        ...confirmedBooking,
        paymentStatus: 'paid',
        paymentProvider: provider,
        paymentRef: verifyRes.data.paymentId,
        status: 'confirmed',
      };
      setConfirmedBooking(updated);
      setPaymentReceipt(verifyRes.data);
    } catch (err) {
      setError(err?.message || 'Payment simulation failed.');
    } finally {
      setPaymentProcessing(false);
    }
  };

  // Confirmation & Payment Status Screen
  if (confirmedBooking) {
    const waPayload = buildBookingWhatsAppPayload(confirmedBooking, siteSettings);
    return (
      <div id="booking-widget" className="card-surface overflow-hidden border-2 border-[#C8962E]/30 p-6 sm:p-8">
        <div className="flex flex-col items-start justify-between gap-4 border-b border-slate-100 pb-5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                Booking Request Received
              </span>
              <h3 className="font-display text-2xl font-bold text-[#0F2744]">
                Ref: {confirmedBooking.bookingRef}
              </h3>
            </div>
          </div>
          <span
            className={`rounded-full px-3.5 py-1.5 text-xs font-bold uppercase tracking-wide ${
              confirmedBooking.paymentStatus === 'paid'
                ? 'bg-emerald-100 text-emerald-800'
                : 'bg-amber-100 text-amber-800'
            }`}
          >
            Payment: {confirmedBooking.paymentStatus}
          </span>
        </div>

        <div className="mt-6 grid gap-4 rounded-2xl bg-slate-50 p-5 text-sm sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <p className="text-xs text-slate-500">Service & Category</p>
            <p className="font-semibold text-slate-900">
              {confirmedBooking.serviceType.toUpperCase()} • {confirmedBooking.vehicleCategory}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Route</p>
            <p className="font-semibold text-slate-900">
              {confirmedBooking.pickupLocation}
              {confirmedBooking.dropLocation ? ` → ${confirmedBooking.dropLocation}` : ''}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Pickup Schedule</p>
            <p className="font-semibold text-slate-900">
              {confirmedBooking.pickupDate} at {confirmedBooking.pickupTime}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Passenger</p>
            <p className="font-semibold text-slate-900">
              {confirmedBooking.customerName} ({confirmedBooking.passengers} Pax)
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Contact</p>
            <p className="font-semibold text-slate-900">{confirmedBooking.customerMobile}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Total Payable</p>
            <p className="font-display text-lg font-extrabold text-[#0F2744]">
              ₹{Number(confirmedBooking.payableAmount).toLocaleString('en-IN')}
            </p>
          </div>
        </div>

        {confirmedBooking.paymentStatus !== 'paid' ? (
          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5">
            <h4 className="font-display text-base font-bold text-[#0F2744]">
              Complete Payment (Pluggable Gateway Preview)
            </h4>
            <p className="mt-1 text-xs text-slate-500">
              Choose Razorpay or Stripe test checkout, or pay directly to chauffeur upon pickup.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <button
                type="button"
                disabled={paymentProcessing}
                onClick={() => handleSimulatedPayment('razorpay')}
                className="btn-primary"
              >
                <CreditCard className="h-4 w-4 text-[#C8962E]" />
                {paymentProcessing ? 'Processing...' : 'Pay via Razorpay (Test)'}
              </button>
              <button
                type="button"
                disabled={paymentProcessing}
                onClick={() => handleSimulatedPayment('stripe')}
                className="btn-outline"
              >
                <CreditCard className="h-4 w-4" />
                Pay via Stripe (Test)
              </button>
              <a
                href={waPayload.waLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
              >
                <MessageCircle className="h-4 w-4" />
                Send on WhatsApp
              </a>
            </div>
          </div>
        ) : (
          <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
            <strong>Payment Verified!</strong> Transaction ID:{' '}
            <code className="rounded bg-white px-2 py-0.5 text-xs">
              {paymentReceipt?.paymentId || confirmedBooking.paymentRef}
            </code>{' '}
            via <span className="uppercase">{confirmedBooking.paymentProvider}</span>. Your chauffeur details will be shared 2 hours prior to pickup.
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              setConfirmedBooking(null);
              setPaymentReceipt(null);
              setForm(INITIAL_FORM);
            }}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#0F2744] hover:underline"
          >
            <RotateCcw className="h-4 w-4" />
            Book Another Ride
          </button>
          <a href="/booking-status" className="text-sm font-semibold text-[#C8962E] hover:underline">
            View Booking & Payment Status Page →
          </a>
        </div>
      </div>
    );
  }

  return (
    <div id="booking-widget" className="card-surface overflow-hidden border border-slate-200/90 bg-white">
      {/* 5-Tab Switcher */}
      <div className="flex flex-wrap border-b border-slate-200 bg-slate-50/80 p-1.5 sm:gap-1">
        {SERVICE_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = form.serviceType === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleChange('serviceType', tab.id)}
              className={`flex flex-1 min-w-[110px] items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-bold transition sm:text-sm ${
                active
                  ? 'bg-[#0F2744] text-white shadow-sm'
                  : 'text-slate-600 hover:bg-white hover:text-[#0F2744]'
              }`}
            >
              <Icon className={`h-4 w-4 ${active ? 'text-[#C8962E]' : 'text-slate-400'}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      <form onSubmit={handleSubmit} className="p-5 sm:p-6">
        {/* Contextual Sub-options */}
        {form.serviceType === 'outstation' && (
          <div className="mb-4 flex flex-wrap gap-2">
            {[
              { id: 'one_way', label: 'One-Way Trip' },
              { id: 'round_trip', label: 'Round Trip' },
            ].map((sub) => (
              <button
                key={sub.id}
                type="button"
                onClick={() => handleChange('tripSubType', sub.id)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                  form.tripSubType === sub.id
                    ? 'bg-[#C8962E] text-slate-950'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {sub.label}
              </button>
            ))}
          </div>
        )}

        {form.serviceType === 'airport' && (
          <div className="mb-4 flex flex-wrap gap-2">
            {[
              { id: 'airport_pickup', label: 'Pickup from Airport' },
              { id: 'airport_drop', label: 'Drop to Airport' },
            ].map((sub) => (
              <button
                key={sub.id}
                type="button"
                onClick={() => handleChange('tripSubType', sub.id)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                  form.tripSubType === sub.id
                    ? 'bg-[#C8962E] text-slate-950'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {sub.label}
              </button>
            ))}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* Pickup */}
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Pickup City / Address *</label>
            <input
              type="text"
              placeholder="e.g. Connaught Place, New Delhi"
              value={form.pickupLocation}
              onChange={(e) => handleChange('pickupLocation', e.target.value)}
              className="input-field"
              required
            />
          </div>

          {/* Drop or Package or Hours */}
          {form.serviceType === 'packages' ? (
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Select Tour Package *</label>
              <select
                value={form.packageId}
                onChange={(e) => handleChange('packageId', e.target.value)}
                className="input-field"
              >
                <option value="">Choose a curated package</option>
                {packages.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title} (₹{p.startingPackagePrice.toLocaleString('en-IN')})
                  </option>
                ))}
              </select>
            </div>
          ) : form.serviceType === 'local' || form.serviceType === 'local_taxi' ? (
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Rental Package</label>
              <select
                value={form.localPackageHours}
                onChange={(e) => handleChange('localPackageHours', e.target.value)}
                className="input-field"
              >
                <option value="4 Hrs / 40 Km">4 Hrs / 40 Km</option>
                <option value="8 Hrs / 80 Km">8 Hrs / 80 Km</option>
                <option value="12 Hrs / 120 Km">12 Hrs / 120 Km</option>
              </select>
            </div>
          ) : (
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Drop City / Airport *</label>
              <input
                type="text"
                placeholder={form.serviceType === 'airport' ? 'e.g. IGI Airport T3' : 'e.g. Jaipur, Rajasthan'}
                value={form.dropLocation}
                onChange={(e) => handleChange('dropLocation', e.target.value)}
                className="input-field"
                required
              />
            </div>
          )}

          {/* Date */}
          <div>
            <label className="mb-1 flex items-center gap-1 text-xs font-semibold text-slate-700">
              <Calendar className="h-3.5 w-3.5 text-[#C8962E]" /> Pickup Date *
            </label>
            <input
              type="date"
              value={form.pickupDate}
              onChange={(e) => handleChange('pickupDate', e.target.value)}
              className="input-field"
              required
            />
          </div>

          {/* Time */}
          <div>
            <label className="mb-1 flex items-center gap-1 text-xs font-semibold text-slate-700">
              <Clock className="h-3.5 w-3.5 text-[#C8962E]" /> Pickup Time *
            </label>
            <input
              type="time"
              value={form.pickupTime}
              onChange={(e) => handleChange('pickupTime', e.target.value)}
              className="input-field"
              required
            />
          </div>

          {/* Vehicle Category */}
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Vehicle Category</label>
            <select
              value={form.vehicleCategory}
              onChange={(e) => handleChange('vehicleCategory', e.target.value)}
              className="input-field"
            >
              {VEHICLE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Passengers */}
          <div>
            <label className="mb-1 flex items-center gap-1 text-xs font-semibold text-slate-700">
              <Users className="h-3.5 w-3.5 text-[#C8962E]" /> Passengers
            </label>
            <input
              type="number"
              min={1}
              max={30}
              value={form.passengers}
              onChange={(e) => handleChange('passengers', Number(e.target.value))}
              className="input-field"
            />
          </div>

          {/* Optional Return Date or Flight No */}
          {form.serviceType === 'airport' ? (
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Flight Number (Optional)</label>
              <input
                type="text"
                placeholder="e.g. AI-806 / 6E-204"
                value={form.flightNumber}
                onChange={(e) => handleChange('flightNumber', e.target.value)}
                className="input-field"
              />
            </div>
          ) : form.serviceType === 'outstation' && form.tripSubType === 'round_trip' ? (
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Return Date</label>
              <input
                type="date"
                value={form.returnDate}
                onChange={(e) => handleChange('returnDate', e.target.value)}
                className="input-field"
              />
            </div>
          ) : (
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Promo Code</label>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  placeholder="EAGLE10"
                  value={form.promoCode}
                  onChange={(e) => handleChange('promoCode', e.target.value)}
                  className="input-field uppercase"
                />
                <button
                  type="button"
                  onClick={handleApplyPromo}
                  className="rounded-xl bg-slate-900 px-3 text-xs font-semibold text-white hover:bg-slate-800"
                >
                  Apply
                </button>
              </div>
              {promoError && <p className="mt-1 text-[11px] text-rose-600">{promoError}</p>}
              {appliedOffer && (
                <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                  <Tag className="h-3 w-3" /> {appliedOffer.code} applied (-₹{discountAmount})
                </p>
              )}
            </div>
          )}

          {/* Customer Name */}
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Full Name *</label>
            <input
              type="text"
              placeholder="Your Name"
              value={form.customerName}
              onChange={(e) => handleChange('customerName', e.target.value)}
              className="input-field"
              required
            />
          </div>

          {/* Mobile */}
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Mobile Number *</label>
            <input
              type="tel"
              placeholder="+91 98765 43210"
              value={form.customerMobile}
              onChange={(e) => handleChange('customerMobile', e.target.value)}
              className="input-field"
              required
            />
          </div>

          {/* Email */}
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Email Address *</label>
            <input
              type="email"
              placeholder="you@example.com"
              value={form.customerEmail}
              onChange={(e) => handleChange('customerEmail', e.target.value)}
              className="input-field"
              required
            />
          </div>

          {/* Additional Requirements */}
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Additional Requirements (Luggage carrier, child seat, sightseeing stops)
            </label>
            <input
              type="text"
              placeholder="Any special instruction for your chauffeur..."
              value={form.additionalRequirements}
              onChange={(e) => handleChange('additionalRequirements', e.target.value)}
              className="input-field"
            />
          </div>
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700">
            {error}
          </div>
        )}

        {/* Fare Estimate Bar + Submit */}
        <div className="mt-5 flex flex-col items-start justify-between gap-4 rounded-2xl bg-slate-50 p-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Estimated Fare (incl. 5% GST)
            </p>
            <div className="mt-0.5 flex items-baseline gap-2.5">
              <span className="font-display text-2xl font-extrabold text-[#0F2744]">
                ₹{finalPayable.toLocaleString('en-IN')}
              </span>
              {discountAmount > 0 && (
                <span className="text-xs font-semibold text-emerald-700 line-through">
                  ₹{estimate?.estimatedFare.toLocaleString('en-IN')}
                </span>
              )}
              <span className="text-xs text-slate-500">
                • Transparent billing • Pay online or after trip
              </span>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn-gold w-full justify-center px-6 py-3.5 text-sm font-extrabold sm:w-auto"
          >
            {submitting ? 'Confirming Booking...' : 'Confirm & Get Instant Ref'}
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </form>
    </div>
  );
}
