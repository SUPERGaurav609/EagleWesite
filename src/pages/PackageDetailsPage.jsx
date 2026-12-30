import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  CheckCircle2,
  XCircle,
  Clock,
  MapPin,
  ArrowLeft,
  Calendar,
  Users,
  Car,
  Phone,
  User,
  MessageCircle,
} from 'lucide-react';
import { buildBookingWhatsAppPayload } from '../services/notificationHooks';
import SeoHead from '../components/seo/SeoHead';
import { packageService } from '../services/packageService';
import { bookingService } from '../services/bookingService';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { buildOfferJsonLd, buildBreadcrumbJsonLd } from '../utils/seoUtils';

export default function PackageDetailsPage() {
  const { slug } = useParams();
  const { siteSettings } = useSiteSettings();
  const [pkg, setPkg] = useState(null);
  const [loading, setLoading] = useState(true);

  const [bookingMode, setBookingMode] = useState('full'); // 'full' | 'per_person'
  const [persons, setPersons] = useState('2');
  const [form, setForm] = useState({
    pickupLocation: '',
    dropLocation: '',
    travelDate: '',
    travelTime: '09:00',
    customerName: '',
    mobile: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [bookingSuccess, setBookingSuccess] = useState(null);

  useEffect(() => {
    setLoading(true);
    setBookingSuccess(null);
    setFormError('');
    packageService
      .getPackageBySlug(slug)
      .then((r) => {
        const data = r?.data || null;
        setPkg(data);
        if (data?.destination) {
          setForm((prev) => ({
            ...prev,
            dropLocation: prev.dropLocation || data.destination,
          }));
        }
      })
      .catch(() => setPkg(null))
      .finally(() => setLoading(false));
  }, [slug]);

  useEffect(() => {
    if (!loading && pkg && window.location.hash === '#book-package') {
      const el = document.getElementById('book-package');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [loading, pkg]);

  const fullPackagePrice = Number(pkg?.startingPackagePrice || 0);
  const perPersonPrice = Number(
    pkg?.pricePerPerson || Math.round(fullPackagePrice / 2)
  );
  const totalPrice =
    bookingMode === 'per_person'
      ? perPersonPrice * Math.max(1, Number(persons) || 1)
      : fullPackagePrice;

  const handleBookPackage = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!form.pickupLocation.trim() || !form.dropLocation.trim() || !form.travelDate) {
      setFormError('Please fill pickup location, drop location, and travel date.');
      return;
    }
    if (!form.customerName.trim() || form.mobile.trim().length < 10) {
      setFormError('Please enter your name and valid 10-digit mobile number.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await bookingService.createBooking({
        serviceType: 'packages',
        packageId: pkg.id,
        packageTitle: pkg.title,
        bookingMode: bookingMode === 'per_person' ? 'Per Person' : 'Full Package',
        passengers: bookingMode === 'per_person' ? Math.max(1, Number(persons) || 1) : 4,
        pickupLocation: form.pickupLocation.trim(),
        dropLocation: form.dropLocation.trim(),
        travelDate: form.travelDate,
        travelTime: form.travelTime,
        customerName: form.customerName.trim(),
        customerPhone: form.mobile.trim(),
        estimatedFare: totalPrice,
      });
      setBookingSuccess(res?.data || { bookingRef: 'EC-CONFIRMED' });
    } catch (err) {
      setFormError(err?.message || 'Unable to confirm booking. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="mx-auto max-w-5xl px-4 py-20 text-center text-slate-500">Loading package...</div>;
  }

  if (!pkg) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-[#0F2744]">Tour Package Not Found</h1>
        <Link to="/packages" className="btn-primary mt-5">
          Back to Packages
        </Link>
      </div>
    );
  }

  const jsonLd = [
    buildOfferJsonLd(pkg, siteSettings),
    buildBreadcrumbJsonLd([
      { name: 'Home', url: '/' },
      { name: 'Tour Packages', url: '/packages' },
      { name: pkg.title, url: `/packages/${pkg.slug}` },
    ]),
  ];

  return (
    <>
      <SeoHead
        title={`${pkg.title} (${pkg.duration}) | ${siteSettings.brandName}`}
        description={pkg.summary}
        ogImage={pkg.imageUrl}
        jsonLd={jsonLd}
      />

      <section
        className="bg-[#0F2744] py-12 text-white"
        style={{ fontFamily: "'Roboto Variable', 'Roboto', system-ui, sans-serif" }}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Link to="/packages" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C8962E] hover:underline">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Tour Packages
          </Link>
          <div className="mt-4 grid items-center gap-8 lg:grid-cols-2">
            <div>
              <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-[#DFB04C]">
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-4 w-4" /> {pkg.duration}
                </span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-4 w-4" /> {pkg.destination}
                </span>
              </div>
              <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                {pkg.title}
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-slate-200">{pkg.summary}</p>
              <div className="mt-6 flex items-baseline gap-3">
                <span className="font-display text-3xl font-extrabold text-[#C8962E]">
                  ₹{pkg.startingPackagePrice.toLocaleString('en-IN')}
                </span>
                <span className="text-xs text-slate-300">
                  Private cab package (approx. ₹{pkg.pricePerPerson.toLocaleString('en-IN')}/person)
                </span>
              </div>
            </div>
            <div className="overflow-hidden rounded-3xl shadow-elevated">
              <img src={pkg.imageUrl} alt={pkg.imageAlt} className="h-72 w-full object-cover sm:h-80" />
            </div>
          </div>
        </div>
      </section>

      <section
        className="py-12"
        style={{ fontFamily: "'Roboto Variable', 'Roboto', system-ui, sans-serif" }}
      >
        <div className="mx-auto max-w-7xl space-y-12 px-4 sm:px-6 lg:px-8">
          {/* Itinerary & Highlights */}
          <div className="grid gap-8 lg:grid-cols-3">
            <div className="space-y-6 lg:col-span-2">
              <div className="card-surface p-6">
                <h2 className="text-2xl font-extrabold tracking-tight text-[#0F2744] sm:text-3xl">
                  Day-by-Day Itinerary
                </h2>
                <div className="mt-5 space-y-4">
                  {pkg.itinerary?.map((step) => (
                    <div key={step.day} className="flex gap-4 border-l-2 border-[#C8962E] pl-4">
                      <div>
                        <span className="text-xs font-bold uppercase text-[#C8962E]">Day {step.day}</span>
                        <h3 className="text-base font-extrabold tracking-tight text-[#0F2744]">{step.title}</h3>
                        <p className="mt-1 text-sm text-slate-600">{step.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="card-surface p-6">
                <h3 className="text-lg font-extrabold tracking-tight text-[#0F2744]">Trip Highlights</h3>
                <ul className="mt-4 space-y-2.5 text-sm text-slate-700">
                  {pkg.highlights?.map((h) => (
                    <li key={h} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#C8962E]" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="card-surface p-6">
                <h3 className="text-lg font-extrabold tracking-tight text-[#0F2744]">Inclusions & Exclusions</h3>
                <ul className="mt-3 space-y-2 text-xs text-slate-700">
                  {pkg.inclusions?.map((inc) => (
                    <li key={inc} className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" /> {inc}
                    </li>
                  ))}
                  {pkg.exclusions?.map((exc) => (
                    <li key={exc} className="flex items-center gap-2 text-slate-500">
                      <XCircle className="h-4 w-4 text-rose-400" /> {exc}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Dedicated Package Booking Form (Full Package / Per Person auto price) */}
          <div
            id="book-package"
            className="overflow-hidden rounded-[10px] border border-slate-200/80 border-t-4 border-t-[#0F2744] bg-white shadow-[0_10px_30px_rgba(15,39,68,0.10)]"
          >
            <div className="border-b border-slate-100 bg-[#F8FAFC] px-6 py-5 sm:px-8">
              <h2 className="text-lg font-bold tracking-tight text-[#0F2744] sm:text-xl">
                Book <span className="text-[#1B4978]">{pkg.title}</span>
              </h2>
              <p className="mt-1 text-xs text-slate-500 sm:text-sm">
                Choose Full Private Cab Package or Per Person booking — price calculates automatically.
              </p>
            </div>

            <div className="p-6 sm:p-8">
              {bookingSuccess ? (
                <div className="rounded-[10px] border border-emerald-200 bg-emerald-50 p-6 text-center">
                  <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
                  <h3 className="mt-3 text-lg font-extrabold text-emerald-900">
                    Booking Request Received!
                  </h3>
                  <p className="mt-1 text-sm text-emerald-800">
                    Reference ID: <strong className="font-mono">{bookingSuccess.bookingRef}</strong>
                  </p>
                  <p className="mt-1 text-xs text-emerald-700">
                    Total Estimated Price: <strong>₹{totalPrice.toLocaleString('en-IN')}</strong> ({bookingMode === 'per_person' ? `${persons} Person(s)` : 'Full Package'})
                  </p>
                  <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                    <a
                      href={buildBookingWhatsAppPayload(
                        {
                          ...bookingSuccess,
                          serviceType: 'packages',
                          vehicleCategory: pkg.title,
                          pickupLocation: form.pickupLocation,
                          dropLocation: form.dropLocation,
                          pickupDate: form.travelDate,
                          pickupTime: form.travelTime,
                          customerName: form.customerName,
                          customerMobile: form.mobile,
                          passengers: bookingMode === 'per_person' ? persons : 4,
                          payableAmount: totalPrice,
                        },
                        siteSettings
                      ).waLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 rounded-[10px] bg-[#22C55E] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#16A34A]"
                    >
                      <MessageCircle className="h-4 w-4" />
                      Send on WhatsApp
                    </a>
                    <Link
                      to={`/booking-status?ref=${bookingSuccess.bookingRef}`}
                      className="rounded-[10px] bg-[#0F2744] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#1B4978]"
                    >
                      Track Booking Status →
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setBookingSuccess(null);
                        setForm({
                          pickupLocation: '',
                          dropLocation: pkg.destination || '',
                          travelDate: '',
                          travelTime: '09:00',
                          customerName: '',
                          mobile: '',
                        });
                      }}
                      className="rounded-[10px] border border-[#0F2744] bg-white px-5 py-2.5 text-xs font-bold text-[#0F2744] transition hover:bg-slate-50"
                    >
                      Book Another Trip
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleBookPackage} className="space-y-6">
                  {/* Booking Mode Switcher */}
                  <div className="grid gap-3 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => setBookingMode('full')}
                      className={`flex items-center justify-between rounded-[10px] border-2 px-4 py-3.5 text-left transition ${
                        bookingMode === 'full'
                          ? 'border-[#0F2744] bg-[#EDF3FA]'
                          : 'border-slate-200 bg-white hover:border-[#1B4978]/50'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={`flex h-9 w-9 items-center justify-center rounded-full ${
                            bookingMode === 'full'
                              ? 'bg-[#0F2744] text-[#C8962E]'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          <Car className="h-4 w-4" />
                        </span>
                        <div>
                          <p className="text-sm font-extrabold text-[#0F2744]">Full Package</p>
                          <p className="text-[11px] text-slate-500">Complete private AC cab</p>
                        </div>
                      </div>
                      <span className="text-sm font-extrabold text-[#1B4978]">
                        ₹{fullPackagePrice.toLocaleString('en-IN')}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setBookingMode('per_person')}
                      className={`flex items-center justify-between rounded-[10px] border-2 px-4 py-3.5 text-left transition ${
                        bookingMode === 'per_person'
                          ? 'border-[#0F2744] bg-[#EDF3FA]'
                          : 'border-slate-200 bg-white hover:border-[#1B4978]/50'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={`flex h-9 w-9 items-center justify-center rounded-full ${
                            bookingMode === 'per_person'
                              ? 'bg-[#0F2744] text-[#C8962E]'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          <Users className="h-4 w-4" />
                        </span>
                        <div>
                          <p className="text-sm font-extrabold text-[#0F2744]">Per Person</p>
                          <p className="text-[11px] text-slate-500">Pay per traveller count</p>
                        </div>
                      </div>
                      <span className="text-sm font-extrabold text-[#1B4978]">
                        ₹{perPersonPrice.toLocaleString('en-IN')}/person
                      </span>
                    </button>
                  </div>

                  {formError && (
                    <div className="rounded-[10px] border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-700">
                      {formError}
                    </div>
                  )}

                  {/* Form Fields */}
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <div>
                      <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                        Pickup Location *
                      </label>
                      <div className="relative">
                        <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#1B4978]" />
                        <input
                          type="text"
                          placeholder="Enter pickup city / address"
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
                          placeholder="Enter drop location"
                          value={form.dropLocation}
                          onChange={(e) => setForm((p) => ({ ...p, dropLocation: e.target.value }))}
                          className="input-field !rounded-[10px] !pl-9"
                          required
                        />
                      </div>
                    </div>

                    {bookingMode === 'per_person' && (
                      <div>
                        <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                          Number of Persons *
                        </label>
                        <div className="relative">
                          <Users className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#1B4978]" />
                          <input
                            type="number"
                            min={1}
                            max={50}
                            placeholder="e.g. 2"
                            value={persons}
                            onChange={(e) => {
                              const val = e.target.value;
                              if (val === '' || (Number(val) >= 0 && Number(val) <= 50)) {
                                setPersons(val);
                              }
                            }}
                            onBlur={() => {
                              const n = Number(persons);
                              if (!n || n < 1) setPersons('1');
                            }}
                            className="input-field !rounded-[10px] !pl-9"
                            required
                          />
                        </div>
                      </div>
                    )}

                    <div>
                      <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                        Travel Date *
                      </label>
                      <div className="relative">
                        <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#1B4978]" />
                        <input
                          type="date"
                          value={form.travelDate}
                          onChange={(e) => setForm((p) => ({ ...p, travelDate: e.target.value }))}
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
                          value={form.travelTime}
                          onChange={(e) => setForm((p) => ({ ...p, travelTime: e.target.value }))}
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
                          placeholder="Your full name"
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
                          value={form.mobile}
                          onChange={(e) => setForm((p) => ({ ...p, mobile: e.target.value }))}
                          className="input-field !rounded-[10px] !pl-9"
                          required
                        />
                      </div>
                    </div>
                  </div>

                  {/* Auto Price Summary & Submit */}
                  <div className="flex flex-col justify-between gap-4 rounded-[10px] border border-[#1B4978]/20 bg-[#EDF3FA]/65 p-5 sm:flex-row sm:items-center">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        {bookingMode === 'per_person'
                          ? `${Math.max(1, Number(persons) || 1)} Person${(Number(persons) || 1) > 1 ? 's' : ''} × ₹${perPersonPrice.toLocaleString('en-IN')}`
                          : 'Full Private Cab Package'}
                      </p>
                      <div className="mt-0.5 flex items-baseline gap-2.5">
                        <span className="text-2xl font-extrabold text-[#0F2744] sm:text-3xl">
                          ₹{totalPrice.toLocaleString('en-IN')}
                        </span>
                        {pkg.discountPercent > 0 && (
                          <span className="rounded bg-[#C8962E]/20 px-2 py-0.5 text-[10px] font-bold uppercase text-[#0F2744]">
                            {pkg.discountPercent}% OFF Applied
                          </span>
                        )}
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex items-center justify-center gap-2 rounded-[10px] bg-gradient-to-r from-[#0F2744] to-[#1B4978] px-7 py-3.5 text-sm font-bold text-white shadow-[0_8px_20px_rgba(15,39,68,0.25)] transition hover:brightness-110 disabled:opacity-60"
                    >
                      {submitting ? 'Confirming...' : 'Confirm Package Booking'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
