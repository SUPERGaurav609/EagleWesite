import { useState, useEffect } from 'react';
import {
  MapPin,
  Globe,
  Calendar,
  Clock,
  Users,
  Compass,
  Car,
  CheckCircle2,
  CreditCard,
  MessageCircle,
  Tag,
  ArrowRight,
  RotateCcw,
  LocateFixed,
  History,
  User,
  Mail,
  Phone,
  Briefcase,
} from 'lucide-react';
import { VEHICLE_CATEGORIES } from '../../constants/schemas';
import { bookingService } from '../../services/bookingService';
import { packageService } from '../../services/packageService';
import { adminService } from '../../services/adminService';
import { paymentAdapter } from '../../services/paymentAdapter';
import { buildBookingWhatsAppPayload, buildBookingEmailPayload } from '../../services/notificationHooks';
import { useSiteSettings } from '../../context/SiteSettingsContext';
import { trackAnalyticsEvent } from '../../utils/seoUtils';

const SIDEBAR_TABS = [
  { id: 'outstation', label: 'Outstation', icon: Globe },
  { id: 'local_taxi', label: 'Local Taxi', icon: Car },
  { id: 'packages', label: 'Packages', icon: Briefcase },
];

const FULL_TABS = [
  { id: 'outstation', label: 'Outstation', icon: MapPin },
  { id: 'local_taxi', label: 'Local Taxi', icon: Car },
  { id: 'packages', label: 'Packages', icon: Compass },
  { id: 'local', label: 'Local', icon: Clock },
  { id: 'airport', label: 'Airport', icon: Globe },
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

export default function BookingWidget({
  variant = 'full',
  preselectedPackageId = '',
  preselectedCategory = '',
  prefillRoute = null,
  externalServiceType = '',
}) {
  const isSidebar = variant === 'sidebar';
  const { siteSettings } = useSiteSettings();
  const [form, setForm] = useState({
    ...INITIAL_FORM,
    serviceType: preselectedPackageId ? 'packages' : isSidebar ? 'local_taxi' : 'outstation',
    packageId: preselectedPackageId || '',
    vehicleCategory: preselectedCategory || 'SEDAN',
  });
  const [packages, setPackages] = useState([]);
  const [offers, setOffers] = useState([]);
  const [estimate, setEstimate] = useState(null);
  const [appliedOffer, setAppliedOffer] = useState(null);
  const [promoError, setPromoError] = useState('');
  const [showExtras, setShowExtras] = useState(false);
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
        tripSubType: 'one_way',
        pickupLocation: prefillRoute.origin,
        dropLocation: prefillRoute.destination,
      }));
    }
  }, [prefillRoute]);

  useEffect(() => {
    if (externalServiceType) {
      setForm((prev) => ({
        ...prev,
        serviceType: externalServiceType,
        tripSubType:
          externalServiceType === 'airport'
            ? 'airport_pickup'
            : externalServiceType === 'outstation'
              ? 'one_way'
              : prev.tripSubType,
      }));
    }
  }, [externalServiceType]);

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
    if (
      form.serviceType !== 'local' &&
      form.serviceType !== 'local_taxi' &&
      form.serviceType !== 'packages' &&
      !form.dropLocation.trim()
    ) {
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
      <div
        id="booking-widget"
        className={`border-2 border-[#1B4978]/25 bg-white shadow-[0_12px_35px_rgba(15,39,68,0.12)] ${
          isSidebar ? 'rounded-[5px] p-5' : 'rounded-2xl p-6 sm:p-8'
        }`}
      >
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EDF3FA] text-[#0F2744]">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#1B4978]">
                Booking Request Received
              </span>
              <h3 className="font-display text-lg font-extrabold text-[#0F2744]">
                Ref: {confirmedBooking.bookingRef}
              </h3>
            </div>
          </div>
          <span
            className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wide ${
              confirmedBooking.paymentStatus === 'paid'
                ? 'bg-emerald-100 text-emerald-800'
                : 'bg-amber-100 text-amber-800'
            }`}
          >
            {confirmedBooking.paymentStatus}
          </span>
        </div>

        <div
          className={`mt-4 grid gap-3 rounded-xl bg-slate-50 p-4 text-xs ${
            isSidebar ? 'grid-cols-1' : 'sm:grid-cols-2 lg:grid-cols-3'
          }`}
        >
          <div>
            <p className="text-[11px] text-slate-500">Service & Category</p>
            <p className="font-semibold text-slate-900">
              {confirmedBooking.serviceType.toUpperCase()} • {confirmedBooking.vehicleCategory}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-slate-500">Route</p>
            <p className="font-semibold text-slate-900">
              {confirmedBooking.pickupLocation}
              {confirmedBooking.dropLocation ? ` → ${confirmedBooking.dropLocation}` : ''}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-slate-500">Pickup Schedule</p>
            <p className="font-semibold text-slate-900">
              {confirmedBooking.pickupDate} at {confirmedBooking.pickupTime}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-slate-500">Passenger</p>
            <p className="font-semibold text-slate-900">
              {confirmedBooking.customerName} ({confirmedBooking.customerMobile})
            </p>
          </div>
          <div>
            <p className="text-[11px] text-slate-500">Total Payable</p>
            <p className="font-display text-base font-extrabold text-[#0F2744]">
              ₹{Number(confirmedBooking.payableAmount).toLocaleString('en-IN')}
            </p>
          </div>
        </div>

        {confirmedBooking.paymentStatus !== 'paid' ? (
          <div className="mt-4 rounded-xl border border-slate-200 bg-white p-4">
            <h4 className="font-display text-sm font-bold text-[#0F2744]">
              Complete Payment
            </h4>
            <p className="mt-0.5 text-[11px] text-slate-500">
              Test Razorpay/Stripe checkout or confirm on WhatsApp.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                disabled={paymentProcessing}
                onClick={() => handleSimulatedPayment('razorpay')}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#0F2744] px-3 py-2.5 text-xs font-bold text-white transition hover:bg-[#1B4978]"
              >
                <CreditCard className="h-3.5 w-3.5" />
                {paymentProcessing ? 'Processing...' : 'Razorpay (Test)'}
              </button>
              <button
                type="button"
                disabled={paymentProcessing}
                onClick={() => handleSimulatedPayment('stripe')}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-xs font-bold text-slate-800 hover:bg-slate-50"
              >
                <CreditCard className="h-3.5 w-3.5" />
                Stripe (Test)
              </button>
              <a
                href={waPayload.waLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#22C55E] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#16A34A]"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                Send on WhatsApp
              </a>
            </div>
          </div>
        ) : (
          <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-900">
            <strong>Payment Verified!</strong> ID:{' '}
            <code className="rounded bg-white px-1.5 py-0.5 text-[11px]">
              {paymentReceipt?.paymentId || confirmedBooking.paymentRef}
            </code>{' '}
            via <span className="uppercase">{confirmedBooking.paymentProvider}</span>.
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs">
          <button
            type="button"
            onClick={() => {
              setConfirmedBooking(null);
              setPaymentReceipt(null);
              setForm({
                ...INITIAL_FORM,
                serviceType: isSidebar ? 'local_taxi' : 'outstation',
              });
            }}
            className="inline-flex items-center gap-1.5 font-semibold text-[#0F2744] hover:underline"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Book Another Ride
          </button>
          <a href="/booking-status" className="font-semibold text-[#1B4978] hover:underline">
            Track Status →
          </a>
        </div>
      </div>
    );
  }

  // SIDEBAR VARIANT (matches the fixed right-column booking card in reference screenshots)
  if (isSidebar) {
    const activeMainTab =
      form.serviceType === 'local' || form.serviceType === 'local_taxi' || form.serviceType === 'airport'
        ? 'local_taxi'
        : form.serviceType;

    const handleMainTabClick = (tabId) => {
      if (tabId === 'local_taxi') {
        handleChange('serviceType', 'local_taxi');
      } else if (tabId === 'outstation') {
        setForm((prev) => ({ ...prev, serviceType: 'outstation', tripSubType: 'one_way' }));
      } else {
        handleChange('serviceType', 'packages');
      }
    };

    return (
      <div
        id="booking-widget"
        className="w-full min-w-0 overflow-hidden rounded-[5px] border border-slate-200/80 border-t-4 border-t-[#0F2744] bg-white p-5 shadow-[0_18px_45px_rgba(15,39,68,0.12)] sm:p-6"
      >
        {/* Top 3 Main Tabs */}
        <div className="grid grid-cols-3 gap-1.5 rounded-2xl bg-slate-100/85 p-1.5">
          {SIDEBAR_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeMainTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleMainTabClick(tab.id)}
                className={`flex flex-col items-center justify-center gap-1 rounded-xl px-2 py-2.5 text-[11px] transition-all ${
                  active
                    ? 'bg-white font-bold text-[#0F2744] shadow-[0_4px_12px_rgba(15,39,68,0.08)] ring-1 ring-slate-200/70'
                    : 'font-medium text-slate-500 hover:text-slate-800'
                }`}
              >
                <Icon className={`h-4 w-4 ${active ? 'text-[#1B4978]' : 'text-slate-400'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Sub-Pills (Local / Airport or One-Way / Round Trip) */}
        {activeMainTab === 'local_taxi' && (
          <div className="mt-3.5 flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleChange('serviceType', 'local_taxi')}
              className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
                form.serviceType !== 'airport'
                  ? 'border-[#0F2744] bg-[#0F2744] text-white shadow-sm'
                  : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300'
              }`}
            >
              Local
            </button>
            <button
              type="button"
              onClick={() =>
                setForm((prev) => ({
                  ...prev,
                  serviceType: 'airport',
                  tripSubType: 'airport_pickup',
                }))
              }
              className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
                form.serviceType === 'airport'
                  ? 'border-[#0F2744] bg-[#0F2744] text-white shadow-sm'
                  : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300'
              }`}
            >
              Airport
            </button>
          </div>
        )}

        {activeMainTab === 'outstation' && (
          <div className="mt-3.5 flex items-center gap-2">
            {[
              { id: 'one_way', label: 'One-Way' },
              { id: 'round_trip', label: 'Round Trip' },
            ].map((sub) => (
              <button
                key={sub.id}
                type="button"
                onClick={() => handleChange('tripSubType', sub.id)}
                className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
                  form.tripSubType === sub.id
                    ? 'border-[#0F2744] bg-[#0F2744] text-white shadow-sm'
                    : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300'
                }`}
              >
                {sub.label}
              </button>
            ))}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          {/* Pickup Location */}
          <div>
            <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-600">
              Pickup Location
            </label>
            <div className="relative">
              <LocateFixed className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#1B4978]" />
              <input
                type="text"
                placeholder="Current Location / City"
                value={form.pickupLocation}
                onChange={(e) => handleChange('pickupLocation', e.target.value)}
                className="w-full rounded-[10px] border border-slate-200/90 bg-slate-50/70 py-2.5 pl-10 pr-3 text-xs text-slate-900 placeholder-slate-400 outline-none transition focus:border-[#1B4978] focus:bg-white focus:ring-2 focus:ring-[#1B4978]/15"
                required
              />
            </div>
          </div>

          {/* Contextual Second Field: Select Package / Rental Slab / Drop Location */}
          {form.serviceType === 'packages' ? (
            <div>
              <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-600">
                Select Package
              </label>
              <div className="relative">
                <History className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#1B4978]" />
                <select
                  value={form.packageId}
                  onChange={(e) => handleChange('packageId', e.target.value)}
                  className="w-full rounded-[10px] border border-slate-200/90 bg-slate-50/70 py-2.5 pl-10 pr-3 text-xs font-medium text-slate-900 outline-none transition focus:border-[#1B4978] focus:bg-white focus:ring-2 focus:ring-[#1B4978]/15"
                >
                  <option value="">Choose a destination</option>
                  {packages.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title} (₹{p.startingPackagePrice.toLocaleString('en-IN')})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          ) : form.serviceType === 'local_taxi' || form.serviceType === 'local' ? (
            <div>
              <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-600">
                Select Package
              </label>
              <div className="relative">
                <History className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#1B4978]" />
                <select
                  value={form.localPackageHours}
                  onChange={(e) => handleChange('localPackageHours', e.target.value)}
                  className="w-full rounded-[10px] border border-slate-200/90 bg-slate-50/70 py-2.5 pl-10 pr-3 text-xs font-medium text-slate-900 outline-none transition focus:border-[#1B4978] focus:bg-white focus:ring-2 focus:ring-[#1B4978]/15"
                >
                  <option value="4 Hrs / 40 Km">4 Hrs / 40 Km</option>
                  <option value="8 Hrs / 80 Km">8 Hrs / 80 Km</option>
                  <option value="12 Hrs / 120 Km">12 Hrs / 120 Km</option>
                </select>
              </div>
            </div>
          ) : (
            <div>
              <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-600">
                {form.serviceType === 'airport' ? 'Airport / Drop Location' : 'Drop Location'}
              </label>
              <div className="relative">
                <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#1B4978]" />
                <input
                  type="text"
                  placeholder={form.serviceType === 'airport' ? 'e.g. IGI Airport T3' : 'Destination City'}
                  value={form.dropLocation}
                  onChange={(e) => handleChange('dropLocation', e.target.value)}
                  className="w-full rounded-[10px] border border-slate-200/90 bg-slate-50/70 py-2.5 pl-10 pr-3 text-xs text-slate-900 placeholder-slate-400 outline-none transition focus:border-[#1B4978] focus:bg-white focus:ring-2 focus:ring-[#1B4978]/15"
                  required
                />
              </div>
            </div>
          )}

          {/* Travel Date & Travel Time */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="min-w-0">
              <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-600">
                Travel Date
              </label>
              <input
                type="date"
                value={form.pickupDate}
                onChange={(e) => handleChange('pickupDate', e.target.value)}
                className="w-full min-w-0 rounded-[10px] border border-slate-200/90 bg-slate-50/70 px-2.5 py-2 text-xs text-slate-900 outline-none transition focus:border-[#1B4978] focus:bg-white focus:ring-2 focus:ring-[#1B4978]/15"
                required
              />
            </div>
            <div className="min-w-0">
              <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-600">
                Travel Time
              </label>
              <input
                type="time"
                value={form.pickupTime}
                onChange={(e) => handleChange('pickupTime', e.target.value)}
                className="w-full min-w-0 rounded-[10px] border border-slate-200/90 bg-slate-50/70 px-2.5 py-2 text-xs text-slate-900 outline-none transition focus:border-[#1B4978] focus:bg-white focus:ring-2 focus:ring-[#1B4978]/15"
                required
              />
            </div>
          </div>

          {/* Vehicle Category & Passengers */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="min-w-0">
              <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-600">
                Cab Type
              </label>
              <select
                value={form.vehicleCategory}
                onChange={(e) => handleChange('vehicleCategory', e.target.value)}
                className="w-full min-w-0 rounded-[10px] border border-slate-200/90 bg-slate-50/70 px-2.5 py-2 text-xs font-medium text-slate-900 outline-none transition focus:border-[#1B4978] focus:bg-white focus:ring-2 focus:ring-[#1B4978]/15"
              >
                {VEHICLE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
            <div className="min-w-0">
              <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-600">
                Passengers
              </label>
              <div className="relative">
                <Users className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#1B4978]" />
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={form.passengers}
                  onChange={(e) => handleChange('passengers', Number(e.target.value))}
                  className="w-full min-w-0 rounded-[10px] border border-slate-200/90 bg-slate-50/70 py-2 pl-8 pr-2.5 text-xs text-slate-900 outline-none transition focus:border-[#1B4978] focus:bg-white focus:ring-2 focus:ring-[#1B4978]/15"
                />
              </div>
            </div>
          </div>

          {/* Full Name & Email Address */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="min-w-0">
              <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-600">
                Full Name
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#1B4978]" />
                <input
                  type="text"
                  placeholder="Your Name"
                  value={form.customerName}
                  onChange={(e) => handleChange('customerName', e.target.value)}
                  className="w-full min-w-0 rounded-[10px] border border-slate-200/90 bg-slate-50/70 py-2 pl-8 pr-2.5 text-xs text-slate-900 placeholder-slate-400 outline-none transition focus:border-[#1B4978] focus:bg-white focus:ring-2 focus:ring-[#1B4978]/15"
                  required
                />
              </div>
            </div>
            <div className="min-w-0">
              <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-600">
                Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#1B4978]" />
                <input
                  type="email"
                  placeholder="Your Email"
                  value={form.customerEmail}
                  onChange={(e) => handleChange('customerEmail', e.target.value)}
                  className="w-full min-w-0 rounded-[10px] border border-slate-200/90 bg-slate-50/70 py-2 pl-8 pr-2.5 text-xs text-slate-900 placeholder-slate-400 outline-none transition focus:border-[#1B4978] focus:bg-white focus:ring-2 focus:ring-[#1B4978]/15"
                  required
                />
              </div>
            </div>
          </div>

          {/* Mobile Number */}
          <div>
            <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-600">
              Mobile Number
            </label>
            <div className="relative">
              <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#1B4978]" />
              <input
                type="tel"
                placeholder="10 Digit Number"
                value={form.customerMobile}
                onChange={(e) => handleChange('customerMobile', e.target.value)}
                className="w-full rounded-[10px] border border-slate-200/90 bg-slate-50/70 py-2.5 pl-10 pr-3 text-xs text-slate-900 placeholder-slate-400 outline-none transition focus:border-[#1B4978] focus:bg-white focus:ring-2 focus:ring-[#1B4978]/15"
                required
              />
            </div>
          </div>

          {/* Optional Promo / Notes Toggle */}
          <div className="flex items-center justify-between pt-0.5 text-[11px]">
            <button
              type="button"
              onClick={() => setShowExtras((prev) => !prev)}
              className="font-semibold text-[#1B4978] hover:underline"
            >
              {showExtras ? '− Hide Promo / Notes' : '+ Have Promo Code or Note?'}
            </button>
            <span className="rounded-full bg-[#EDF3FA] px-3 py-1 font-extrabold text-[#0F2744]">
              Est: ₹{finalPayable.toLocaleString('en-IN')}
            </span>
          </div>

          {showExtras && (
            <div className="space-y-2 rounded-2xl border border-slate-200/70 bg-slate-50 p-3">
              <div className="flex gap-1.5">
                <input
                  type="text"
                  placeholder="Promo (e.g. EAGLE10)"
                  value={form.promoCode}
                  onChange={(e) => handleChange('promoCode', e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs uppercase outline-none"
                />
                <button
                  type="button"
                  onClick={handleApplyPromo}
                  className="rounded-xl bg-[#0F2744] px-3.5 text-[11px] font-bold text-white"
                >
                  Apply
                </button>
              </div>
              {promoError && <p className="text-[10px] text-rose-600">{promoError}</p>}
              {appliedOffer && (
                <p className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700">
                  <Tag className="h-3 w-3" /> {appliedOffer.code} applied (-₹{discountAmount})
                </p>
              )}
              <input
                type="text"
                placeholder="Flight no. / special instructions..."
                value={form.additionalRequirements}
                onChange={(e) => handleChange('additionalRequirements', e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs outline-none"
              />
            </div>
          )}

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] font-medium text-rose-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#0F2744] to-[#1B4978] py-3.5 text-xs font-bold text-white shadow-[0_8px_20px_rgba(15,39,68,0.28)] transition hover:brightness-110 active:scale-[0.99]"
          >
            {submitting ? 'Confirming...' : 'Book Trip Now'}
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </form>
      </div>
    );
  }

  // FULL-WIDTH VARIANT (for FleetDetailsPage, PackageDetailsPage, RoutesPage)
  return (
    <div id="booking-widget" className="card-surface overflow-hidden border border-slate-200/90 bg-white">
      <div className="flex flex-wrap border-b border-slate-200 bg-slate-50/80 p-1.5 sm:gap-1">
        {FULL_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = form.serviceType === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleChange('serviceType', tab.id)}
              className={`flex min-w-[110px] flex-1 items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-bold transition sm:text-sm ${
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
                    ? 'bg-[#0F2744] text-white'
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
                    ? 'bg-[#0F2744] text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {sub.label}
              </button>
            ))}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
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

          <div>
            <label className="mb-1 flex items-center gap-1 text-xs font-semibold text-slate-700">
              <Calendar className="h-3.5 w-3.5 text-[#1B4978]" /> Pickup Date *
            </label>
            <input
              type="date"
              value={form.pickupDate}
              onChange={(e) => handleChange('pickupDate', e.target.value)}
              className="input-field"
              required
            />
          </div>

          <div>
            <label className="mb-1 flex items-center gap-1 text-xs font-semibold text-slate-700">
              <Clock className="h-3.5 w-3.5 text-[#1B4978]" /> Pickup Time *
            </label>
            <input
              type="time"
              value={form.pickupTime}
              onChange={(e) => handleChange('pickupTime', e.target.value)}
              className="input-field"
              required
            />
          </div>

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

          <div>
            <label className="mb-1 flex items-center gap-1 text-xs font-semibold text-slate-700">
              <Users className="h-3.5 w-3.5 text-[#1B4978]" /> Passengers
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
                  className="rounded-xl bg-[#0F2744] px-3 text-xs font-semibold text-white hover:bg-[#1B4978]"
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
            className="btn-primary w-full justify-center px-6 py-3.5 text-sm font-extrabold sm:w-auto"
          >
            {submitting ? 'Confirming Booking...' : 'Book Trip Now'}
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </form>
    </div>
  );
}
