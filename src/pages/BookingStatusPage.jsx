import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  MapPin,
  Calendar,
  Clock,
  Users,
  User,
  Phone,
  Mail,
  Car,
  Compass,
  FileText,
  ArrowRight,
} from 'lucide-react';
import SeoHead from '../components/seo/SeoHead';
import { bookingService, getSavedBookingRefs } from '../services/bookingService';
import { packageService } from '../services/packageService';
import { fleetService } from '../services/fleetService';

const STATUS_BADGE = {
  pending: 'bg-amber-100 text-amber-800 border-amber-200',
  confirmed: 'bg-blue-100 text-blue-800 border-blue-200',
  assigned: 'bg-indigo-100 text-indigo-800 border-indigo-200',
  processing: 'bg-cyan-100 text-cyan-800 border-cyan-200',
  started: 'bg-purple-100 text-purple-800 border-purple-200',
  completed: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  rejected: 'bg-red-100 text-red-800 border-red-200',
  cancelled: 'bg-rose-100 text-rose-700 border-rose-200',
};

const matchPackageForBooking = (booking, packagesList) => {
  if (!booking || !Array.isArray(packagesList) || packagesList.length === 0) return null;
  if (booking.packageId) {
    const byId = packagesList.find(
      (p) => String(p.id || p._id || '') === String(booking.packageId)
    );
    if (byId) return byId;
  }
  const title = (booking.packageTitle || '').trim().toLowerCase();
  if (title) {
    const exact = packagesList.find((p) => (p.title || '').trim().toLowerCase() === title);
    if (exact) return exact;
    const partial = packagesList.find((p) => {
      const pt = (p.title || '').trim().toLowerCase();
      return pt && (pt.includes(title) || title.includes(pt));
    });
    if (partial) return partial;
  }
  return null;
};

const matchVehicleForBooking = (booking, fleetList) => {
  if (!booking || !Array.isArray(fleetList) || fleetList.length === 0) return null;
  const notes = booking.additionalRequirements || '';
  const match = notes.match(/Vehicle:\s*([^|]+)/i);
  const extractedName = match ? match[1].trim().toLowerCase() : '';

  if (extractedName) {
    const exact = fleetList.find(
      (v) => (v.title || v.name || '').trim().toLowerCase() === extractedName
    );
    if (exact) return exact;
    const partial = fleetList.find((v) => {
      const vt = (v.title || v.name || '').trim().toLowerCase();
      return vt && (vt.includes(extractedName) || extractedName.includes(vt));
    });
    if (partial) return partial;
  }

  if (notes) {
    const lowerNotes = notes.toLowerCase();
    const byNote = fleetList.find((v) => {
      const vt = (v.title || v.name || '').trim().toLowerCase();
      return vt && lowerNotes.includes(vt);
    });
    if (byNote) return byNote;
  }

  const cat = (booking.vehicleCategory || '').trim().toLowerCase();
  if (cat) {
    const parts = cat.split('-').map((p) => p.trim()).filter(Boolean);
    const vehicleNamePart = parts.length > 1 ? parts[parts.length - 1] : cat;
    const byName = fleetList.find((v) => {
      const vt = (v.title || v.name || '').trim().toLowerCase();
      return (
        vt &&
        (vt === vehicleNamePart || vt.includes(vehicleNamePart) || vehicleNamePart.includes(vt))
      );
    });
    if (byName) return byName;

    const byCat = fleetList.find(
      (v) => (v.type || v.category || '').trim().toLowerCase() === (parts[0] || cat)
    );
    if (byCat) return byCat;
  }

  return null;
};

export default function BookingStatusPage() {
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('ref') || '');
  const [bookings, setBookings] = useState([]);
  const [packagesList, setPackagesList] = useState([]);
  const [fleetList, setFleetList] = useState([]);
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState('');

  const loadBookings = async () => {
    const refs = getSavedBookingRefs();
    if (!refs.length) return;
    const results = await Promise.all(
      refs.map((ref) =>
        bookingService
          .getBookingByRef(ref)
          .then((r) => r?.data || null)
          .catch(() => null)
      )
    );
    const valid = results.filter(Boolean);
    setBookings(valid);
    if (valid.length && !selected) setSelected(valid[0]);
  };

  useEffect(() => {
    const initialRef = searchParams.get('ref');
    if (initialRef) {
      bookingService
        .getBookingByRef(initialRef)
        .then((r) => {
          if (r?.data) setSelected(r.data);
        })
        .catch(() => setError('Booking reference not found.'));
    }
    loadBookings();
    packageService
      .getPackages()
      .then((r) => setPackagesList(r?.data || []))
      .catch(() => setPackagesList([]));
    fleetService
      .getFleet()
      .then((r) => setFleetList(r?.data || []))
      .catch(() => setFleetList([]));
  }, []);

  const handleLookup = async (e) => {
    e.preventDefault();
    setError('');
    if (!query.trim()) return;
    try {
      const res = await bookingService.getBookingByRef(query.trim());
      setSelected(res.data);
    } catch (err) {
      setError(err?.message || 'Booking reference not found.');
    }
  };

  const getMediaForBooking = (booking) => {
    if (!booking) return null;
    const isPkg = booking.serviceType === 'packages' || Boolean(booking.packageTitle);
    if (isPkg) {
      const pkg = matchPackageForBooking(booking, packagesList);
      if (pkg) {
        return {
          kind: 'package',
          title: pkg.title || booking.packageTitle,
          image: pkg.imageUrl || pkg.image || '',
          badge: pkg.duration || 'Tour Package',
          subtext: booking.bookingMode ? `Mode: ${booking.bookingMode}` : 'Curated Tour Package',
        };
      }
      if (booking.packageTitle) {
        return {
          kind: 'package',
          title: booking.packageTitle,
          image: '',
          badge: 'Tour Package',
          subtext: booking.bookingMode ? `Mode: ${booking.bookingMode}` : '',
        };
      }
    }
    const veh = matchVehicleForBooking(booking, fleetList);
    if (veh) {
      return {
        kind: 'vehicle',
        title: veh.title || veh.name,
        image: veh.imageUrl || '',
        badge: veh.type || veh.category || 'Cab',
        subtext:
          Number(veh.pricePerKm) > 0
            ? `₹${veh.pricePerKm}/km`
            : booking.tripSubType
              ? booking.tripSubType.replace(/_/g, ' ').toUpperCase()
              : booking.serviceType?.toUpperCase(),
      };
    }
    return null;
  };

  const selectedMedia = getMediaForBooking(selected);
  const isSelectedPkg =
    selected && (selected.serviceType === 'packages' || Boolean(selected.packageTitle));

  return (
    <>
      <SeoHead
        title="Track Booking Status | EAGLE CABS"
        description="Look up your EAGLE CABS booking reference and check your live trip status."
        robots="noindex, follow"
      />

      {/* Hero Search Section */}
      <section
        className="relative overflow-hidden bg-[#0F2744] py-14 text-white"
        style={{ fontFamily: "'Roboto Variable', 'Roboto', system-ui, sans-serif" }}
      >
        <div className="mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#C8962E]">
            Live Trip Tracker
          </span>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
            Track Your Booking Status
          </h1>
          <p className="mx-auto mt-2 max-w-xl text-xs text-slate-300 sm:text-sm">
            Enter your Booking Reference ID (e.g. EC-2026-1041) to check real-time booking approval,
            package/vehicle details, and trip schedule.
          </p>

          <form
            onSubmit={handleLookup}
            className="mx-auto mt-6 flex max-w-xl flex-col gap-3 sm:flex-row"
          >
            <input
              type="text"
              placeholder="Enter Booking Reference (e.g. EC-2026-1041)"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="h-11 w-full shrink-0 rounded-[10px] border border-white/20 bg-white px-4 text-sm font-semibold text-slate-900 outline-none placeholder:font-normal placeholder:text-slate-400 focus:border-[#C8962E] focus:ring-2 focus:ring-[#C8962E]/30 sm:flex-1"
            />
            <button
              type="submit"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-[10px] bg-[#C8962E] px-6 text-sm font-bold text-slate-950 transition hover:bg-[#b58624]"
            >
              <Search className="h-4 w-4" /> Track Booking
            </button>
          </form>
          {error && <p className="mt-2.5 text-xs font-semibold text-rose-300">{error}</p>}
        </div>
      </section>

      {/* Main Content */}
      <section
        className="min-h-[55vh] bg-[#F8FAFC] py-12"
        style={{ fontFamily: "'Roboto Variable', 'Roboto', system-ui, sans-serif" }}
      >
        <div className="mx-auto grid max-w-6xl items-start gap-8 px-4 sm:px-6 lg:grid-cols-3 lg:px-8">
          {/* Left: Recent Bookings */}
          <div className="space-y-3">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
              Recent Bookings ({bookings.length})
            </h2>
            {bookings.length === 0 ? (
              <div className="rounded-[10px] border border-slate-200/80 bg-white p-5 text-xs text-slate-500 shadow-[0_4px_14px_rgba(15,39,68,0.05)]">
                Enter your Booking ID above to check your live booking status.
              </div>
            ) : (
              bookings.map((b) => {
                const media = getMediaForBooking(b);
                const isSelected = selected?.id === b.id;
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setSelected(b)}
                    className={`group flex w-full items-center gap-3 rounded-[10px] border bg-white p-3 text-left shadow-[0_4px_14px_rgba(15,39,68,0.06)] transition ${
                      isSelected
                        ? 'border-[#0F2744] ring-1 ring-[#0F2744]'
                        : 'border-slate-200/80 hover:border-[#1B4978]/50'
                    }`}
                  >
                    <div className="h-14 w-16 shrink-0 overflow-hidden rounded-[10px] bg-[#EDF3FA]">
                      {media?.image ? (
                        <img
                          src={media.image}
                          alt={media.title || b.bookingRef}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-[#1B4978]">
                          {b.serviceType === 'packages' || b.packageTitle ? (
                            <Compass className="h-5 w-5" />
                          ) : (
                            <Car className="h-5 w-5" />
                          )}
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate font-mono text-xs font-extrabold text-[#0F2744]">
                          {b.bookingRef}
                        </span>
                        <span
                          className={`shrink-0 rounded-[10px] border px-1.5 py-0.5 text-[9px] font-bold uppercase ${
                            STATUS_BADGE[b.status] || 'bg-slate-100 text-slate-700 border-slate-200'
                          }`}
                        >
                          {b.status}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-xs font-semibold text-slate-700">
                        {media?.title || `${b.pickupLocation}${b.dropLocation ? ` → ${b.dropLocation}` : ''}`}
                      </p>
                      <p className="mt-0.5 text-[11px] font-bold text-[#1B4978]">
                        ₹{Number(b.payableAmount || b.estimatedFare || 0).toLocaleString('en-IN')}
                      </p>
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* Right: Booking Details Card */}
          <div className="lg:sticky lg:top-24 lg:col-span-2 lg:self-start">
            {selected ? (
              <div className="overflow-hidden rounded-[10px] border border-slate-200/80 border-t-4 border-t-[#0F2744] bg-white shadow-[0_8px_28px_rgba(15,39,68,0.08)]">
                {/* Card Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-white px-6 py-4 sm:px-8">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Booking Reference ID
                    </span>
                    <h2 className="font-mono text-2xl font-extrabold text-[#0F2744]">
                      {selected.bookingRef}
                    </h2>
                  </div>
                  <span
                    className={`rounded-[10px] border px-3.5 py-1.5 text-xs font-bold uppercase tracking-wide ${
                      STATUS_BADGE[selected.status] || 'bg-slate-100 text-slate-700 border-slate-200'
                    }`}
                  >
                    Status: {selected.status}
                  </span>
                </div>

                {/* Matched Package or Vehicle Preview Banner */}
                {selectedMedia && (
                  <div className="border-b border-slate-100 bg-[#F8FAFC] p-5 sm:px-8">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                      {selectedMedia.image ? (
                        <div className="relative h-36 w-full shrink-0 overflow-hidden rounded-[10px] border border-slate-200/80 bg-white sm:h-28 sm:w-44">
                          <img
                            src={selectedMedia.image}
                            alt={selectedMedia.title || 'Booking'}
                            className="h-full w-full object-cover"
                          />
                          {selectedMedia.badge && (
                            <span className="absolute left-2 top-2 rounded-[10px] bg-[#0F2744]/90 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                              {selectedMedia.badge}
                            </span>
                          )}
                        </div>
                      ) : (
                        <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-[10px] bg-[#EDF3FA] text-[#1B4978]">
                          {isSelectedPkg ? (
                            <Compass className="h-8 w-8" />
                          ) : (
                            <Car className="h-8 w-8" />
                          )}
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <span className="inline-block rounded-[10px] bg-[#EDF3FA] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#1B4978]">
                          {isSelectedPkg ? 'Tour Package' : 'Vehicle / Cab'}
                        </span>
                        <h3 className="mt-1.5 text-lg font-extrabold text-[#0F2744]">
                          {selectedMedia.title}
                        </h3>
                        {selectedMedia.subtext && (
                          <p className="mt-0.5 text-xs font-medium text-slate-500">
                            {selectedMedia.subtext}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Details Grid */}
                <div className="p-6 sm:p-8">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="flex items-start gap-3 rounded-[10px] border border-slate-200/70 bg-[#F8FAFC] p-3.5">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#EDF3FA] text-[#1B4978]">
                        <User className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                          Customer Name
                        </p>
                        <p className="truncate text-sm font-bold text-[#0F2744]">
                          {selected.customerName}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3 rounded-[10px] border border-slate-200/70 bg-[#F8FAFC] p-3.5">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#EDF3FA] text-[#1B4978]">
                        <Phone className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                          Mobile Number
                        </p>
                        <p className="truncate text-sm font-bold text-[#0F2744]">
                          {selected.customerMobile}
                        </p>
                      </div>
                    </div>

                    {selected.customerEmail && (
                      <div className="flex items-start gap-3 rounded-[10px] border border-slate-200/70 bg-[#F8FAFC] p-3.5 sm:col-span-2">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#EDF3FA] text-[#1B4978]">
                          <Mail className="h-4 w-4" />
                        </span>
                        <div className="min-w-0">
                          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                            Email Address
                          </p>
                          <p className="truncate text-sm font-bold text-[#0F2744]">
                            {selected.customerEmail}
                          </p>
                        </div>
                      </div>
                    )}

                    <div className="flex items-start gap-3 rounded-[10px] border border-slate-200/70 bg-[#F8FAFC] p-3.5 sm:col-span-2">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#EDF3FA] text-[#1B4978]">
                        <MapPin className="h-4 w-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                          Route / Pickup &amp; Drop
                        </p>
                        <p className="flex flex-wrap items-center gap-1.5 text-sm font-bold text-[#0F2744]">
                          <span>{selected.pickupLocation}</span>
                          {selected.dropLocation && (
                            <>
                              <ArrowRight className="h-3.5 w-3.5 text-[#C8962E]" />
                              <span>{selected.dropLocation}</span>
                            </>
                          )}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3 rounded-[10px] border border-slate-200/70 bg-[#F8FAFC] p-3.5">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#EDF3FA] text-[#1B4978]">
                        <Calendar className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                          Pickup Date &amp; Time
                        </p>
                        <p className="flex items-center gap-1.5 text-sm font-bold text-[#0F2744]">
                          <span>{selected.pickupDate || '-'}</span>
                          {selected.pickupTime && (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
                              <Clock className="h-3 w-3" /> {selected.pickupTime}
                            </span>
                          )}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3 rounded-[10px] border border-slate-200/70 bg-[#F8FAFC] p-3.5">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#EDF3FA] text-[#1B4978]">
                        <Users className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                          Passengers &amp; Service
                        </p>
                        <p className="text-sm font-bold text-[#0F2744]">
                          {selected.passengers} Guests •{' '}
                          <span className="uppercase text-[#1B4978]">
                            {isSelectedPkg ? 'PACKAGE' : selected.serviceType}
                          </span>
                        </p>
                      </div>
                    </div>

                    {selected.additionalRequirements && (
                      <div className="flex items-start gap-3 rounded-[10px] border border-slate-200/70 bg-[#F8FAFC] p-3.5 sm:col-span-2">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#EDF3FA] text-[#1B4978]">
                          <FileText className="h-4 w-4" />
                        </span>
                        <div className="min-w-0">
                          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                            Trip Notes
                          </p>
                          <p className="text-xs font-semibold text-[#0F2744]">
                            {selected.additionalRequirements}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Fare Summary Strip */}
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-[#0F2744]/15 bg-[#EDF3FA] px-5 py-4">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        Total Estimated Fare
                      </p>
                      <p className="text-xs text-slate-600">
                        Transparent billing • No hidden charges
                      </p>
                    </div>
                    <p className="text-2xl font-extrabold text-[#0F2744]">
                      ₹{Number(selected.payableAmount || selected.estimatedFare || 0).toLocaleString('en-IN')}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="rounded-[10px] border border-slate-200/80 bg-white p-10 text-center text-sm text-slate-500 shadow-[0_6px_22px_rgba(15,39,68,0.06)]">
                Select a booking from the left or enter your Booking Reference ID above.
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
