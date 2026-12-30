import { useState, useEffect } from 'react';
import { Trash2, Search } from 'lucide-react';
import { bookingService } from '../../services/bookingService';
import { fleetService } from '../../services/fleetService';
import { packageService } from '../../services/packageService';
import Pagination from '../../components/admin/Pagination';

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
    const exact = packagesList.find(
      (p) => (p.title || '').trim().toLowerCase() === title
    );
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
      return vt && (vt === vehicleNamePart || vt.includes(vehicleNamePart) || vehicleNamePart.includes(vt));
    });
    if (byName) return byName;

    const byCat = fleetList.find(
      (v) => (v.type || v.category || '').trim().toLowerCase() === (parts[0] || cat)
    );
    if (byCat) return byCat;
  }

  return null;
};

const PAGE_SIZE = 10;

const STATUS_OPTIONS = ['pending', 'confirmed', 'assigned', 'processing', 'started', 'completed', 'rejected', 'cancelled'];

const STATUS_STYLES = {
  pending: 'bg-amber-100 text-amber-800',
  confirmed: 'bg-blue-100 text-blue-800',
  assigned: 'bg-indigo-100 text-indigo-800',
  processing: 'bg-cyan-100 text-cyan-800',
  started: 'bg-purple-100 text-purple-800',
  completed: 'bg-emerald-100 text-emerald-800',
  rejected: 'bg-red-100 text-red-800',
  cancelled: 'bg-rose-100 text-rose-700',
};

export function AdminBookingsPage({ mode = 'packages' }) {
  const isFleetMode = mode === 'fleet';
  const isRouteMode = mode === 'routes';
  const isTripMode = mode === 'trips';
  const isPackageMode = mode === 'packages';
  const showVehicleInfo = isFleetMode || isRouteMode || isTripMode;
  const [bookings, setBookings] = useState([]);
  const [fleet, setFleet] = useState([]);
  const [packagesList, setPackagesList] = useState([]);
  const [filter, setFilter] = useState('');
  const [tripTab, setTripTab] = useState('all');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [fareInput, setFareInput] = useState('');
  const [savingFare, setSavingFare] = useState(false);
  const [fareSaved, setFareSaved] = useState(false);

  useEffect(() => {
    setFareInput(selected ? String(selected.payableAmount ?? selected.estimatedFare ?? 0) : '');
    setFareSaved(false);
  }, [selected?.id]);

  const handleSaveFare = async () => {
    if (!selected) return;
    const numericFare = Number(fareInput);
    if (Number.isNaN(numericFare) || numericFare < 0) return;
    setSavingFare(true);
    setFareSaved(false);
    try {
      await bookingService.updateBookingStatus(selected.id, {
        estimatedFare: numericFare,
        payableAmount: numericFare,
      });
      setSelected((prev) =>
        prev ? { ...prev, estimatedFare: numericFare, payableAmount: numericFare } : prev
      );
      setBookings((prev) =>
        prev.map((b) =>
          b.id === selected.id
            ? { ...b, estimatedFare: numericFare, payableAmount: numericFare }
            : b
        )
      );
      setFareSaved(true);
      setTimeout(() => setFareSaved(false), 2000);
    } finally {
      setSavingFare(false);
    }
  };

  const load = (customSearch) => {
    setLoading(true);
    const params = {};
    if (filter) params.status = filter;
    const q = (customSearch !== undefined ? customSearch : search).trim();
    if (q) params.search = q;
    bookingService
      .getBookings(params)
      .then((r) => {
        const raw = r?.data || [];
        const list = raw.filter((b) => {
          const isPkg = b.serviceType === 'packages' || Boolean(b.packageTitle);
          const isRoute = !isPkg && /^Route:/i.test(b.additionalRequirements || '');
          const isFleet =
            !isPkg &&
            !isRoute &&
            (b.serviceType === 'fleet' || /^Vehicle:/i.test(b.additionalRequirements || ''));
          if (isRouteMode) return isRoute;
          if (isFleetMode) return isFleet;
          if (isTripMode) return !isPkg && !isRoute && !isFleet;
          return isPkg;
        });
        setBookings(list);
        if (list.length > 0) {
          setSelected((prev) =>
            prev ? list.find((item) => item.id === prev.id) || list[0] : list[0]
          );
        } else {
          setSelected(null);
        }
      })
      .catch(() => {
        setBookings([]);
        setSelected(null);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    setPage(1);
    setTripTab('all');
    load();
  }, [filter, mode]);

  useEffect(() => {
    if (!showVehicleInfo) return;
    fleetService
      .getFleet()
      .then((r) => setFleet(r?.data || []))
      .catch(() => setFleet([]));
  }, [showVehicleInfo]);

  useEffect(() => {
    if (!isPackageMode) return;
    packageService
      .getPackages()
      .then((r) => setPackagesList(r?.data || []))
      .catch(() => setPackagesList([]));
  }, [isPackageMode]);

  const matchedVehicle = showVehicleInfo ? matchVehicleForBooking(selected, fleet) : null;
  const matchedPackage = isPackageMode ? matchPackageForBooking(selected, packagesList) : null;

  const handleStatusChange = async (id, status) => {
    await bookingService.updateBookingStatus(id, { status });
    load();
    if (selected?.id === id) setSelected((p) => ({ ...p, status }));
  };

  const handleDelete = async (id) => {
    await bookingService.deleteBooking(id);
    if (selected?.id === id) setSelected(null);
    load();
  };

  const filteredBookings = isTripMode
    ? bookings.filter((b) => {
        if (tripTab === 'all') return true;
        if (tripTab === 'outstation') return b.serviceType === 'outstation';
        if (tripTab === 'local') return b.serviceType === 'local_taxi' || b.serviceType === 'local';
        if (tripTab === 'airport') return b.serviceType === 'airport';
        return true;
      })
    : bookings;

  const counts = filteredBookings.reduce(
    (acc, b) => {
      acc.total += 1;
      acc[b.status] = (acc[b.status] || 0) + 1;
      return acc;
    },
    { total: 0, pending: 0, confirmed: 0, processing: 0, started: 0, completed: 0, rejected: 0, cancelled: 0 }
  );

  const tripCounts = isTripMode
    ? {
        all: bookings.length,
        outstation: bookings.filter((b) => b.serviceType === 'outstation').length,
        local: bookings.filter((b) => b.serviceType === 'local_taxi' || b.serviceType === 'local').length,
        airport: bookings.filter((b) => b.serviceType === 'airport').length,
      }
    : null;

  return (
    <div
      className="space-y-5"
      style={{ fontFamily: "'Roboto Variable', 'Roboto', system-ui, sans-serif" }}
    >
      {/* Header + Inline Search & Filter Row */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-[#0F2744]">
            {isTripMode
              ? 'Trip Bookings'
              : isRouteMode
                ? 'Route Bookings'
                : isFleetMode
                  ? 'Fleet Bookings'
                  : 'Package Bookings'}
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            {isTripMode
              ? 'Manage booking widget requests for Outstation, Local Taxi & Airport transfers.'
              : isRouteMode
                ? 'Manage all city-to-city outstation route cab bookings and update status.'
                : isFleetMode
                  ? 'Manage all fleet, cab & Tempo Traveller bookings and update status.'
                  : 'Manage all tour package bookings and update status in real time.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 sm:flex-nowrap">
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search ID, name, mobile..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                if (!e.target.value) load('');
              }}
              onKeyDown={(e) => e.key === 'Enter' && load()}
              className="h-10 w-full rounded-[10px] border border-slate-200 bg-white pl-9 pr-3 text-xs text-slate-800 outline-none transition focus:border-[#1B4978] focus:ring-2 focus:ring-[#1B4978]/15"
            />
          </div>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="h-10 w-full rounded-[10px] border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 outline-none transition focus:border-[#1B4978] focus:ring-2 focus:ring-[#1B4978]/15 sm:w-44"
          >
            <option value="">All Statuses</option>
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>{s.toUpperCase()}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Trip Type Tabs (Outstation / Local Taxi / Airport) */}
      {isTripMode && tripCounts && (
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'all', label: 'All Trips', count: tripCounts.all },
            { id: 'outstation', label: 'Outstation', count: tripCounts.outstation },
            { id: 'local', label: 'Local Taxi', count: tripCounts.local },
            { id: 'airport', label: 'Airport', count: tripCounts.airport },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setTripTab(tab.id);
                setPage(1);
              }}
              className={`inline-flex items-center gap-2 rounded-[10px] border px-3.5 py-2 text-xs font-bold transition ${
                tripTab === tab.id
                  ? 'border-[#0F2744] bg-[#0F2744] text-white shadow-sm'
                  : 'border-slate-200 bg-white text-[#0F2744] hover:border-[#1B4978]/40 hover:bg-[#EDF3FA]'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`rounded-[10px] px-1.5 py-0.5 text-[10px] font-extrabold ${
                  tripTab === tab.id ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                }`}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>
      )}

      {/* Compact Stats Bar */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
        {[
          { label: 'Total', value: counts.total, color: 'text-[#0F2744]' },
          { label: 'Pending', value: counts.pending, color: 'text-amber-700' },
          { label: 'Confirmed', value: counts.confirmed, color: 'text-blue-700' },
          { label: 'Processing', value: counts.processing, color: 'text-cyan-700' },
          { label: 'Started', value: counts.started, color: 'text-purple-700' },
          { label: 'Completed', value: counts.completed, color: 'text-emerald-700' },
          { label: 'Rejected', value: counts.rejected, color: 'text-red-700' },
          { label: 'Cancelled', value: counts.cancelled, color: 'text-rose-700' },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-[10px] border border-slate-200/80 bg-white px-4 py-3 shadow-[0_4px_14px_rgba(15,39,68,0.06)]"
          >
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              {stat.label}
            </p>
            <p className={`mt-0.5 text-xl font-extrabold ${stat.color}`}>{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Main Split: Table + Booking Inspector */}
      <div className="grid items-start gap-6 lg:grid-cols-3">
        <div className="overflow-hidden rounded-[10px] border border-slate-200/80 border-t-4 border-t-[#0F2744] bg-white shadow-[0_6px_22px_rgba(15,39,68,0.08)] lg:col-span-2">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="whitespace-nowrap px-4 py-3.5">Booking ID</th>
                  <th className="whitespace-nowrap px-4 py-3.5">Customer</th>
                  <th className="whitespace-nowrap px-4 py-3.5">Schedule</th>
                  <th className="whitespace-nowrap px-4 py-3.5">Type</th>
                  <th className="whitespace-nowrap px-4 py-3.5">Fare</th>
                  <th className="whitespace-nowrap px-4 py-3.5">Status</th>
                  <th className="whitespace-nowrap px-4 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-12 text-center text-slate-500">
                      Loading bookings...
                    </td>
                  </tr>
                ) : filteredBookings.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-12 text-center text-slate-500">
                      No bookings found.
                    </td>
                  </tr>
                ) : (
                  filteredBookings
                    .slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
                    .map((b) => (
                    <tr
                      key={b.id}
                      onClick={() => setSelected(b)}
                      className={`cursor-pointer transition hover:bg-slate-50 ${
                        selected?.id === b.id ? 'bg-[#EDF3FA]/80' : ''
                      }`}
                    >
                      <td className="whitespace-nowrap px-4 py-3.5 font-mono font-bold text-[#0F2744]">
                        {b.bookingRef}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5">
                        <p className="font-semibold text-[#0F2744]">{b.customerName}</p>
                        <p className="text-[11px] text-slate-500">{b.customerMobile}</p>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-slate-600">
                        {b.pickupDate || '-'} {b.pickupTime || ''}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5">
                        <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase text-slate-700">
                          {b.serviceType === 'packages' || b.packageTitle ? 'PACKAGE' : b.vehicleCategory || b.serviceType}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 font-bold text-[#1B4978]">
                        ₹{Number(b.payableAmount || b.estimatedFare || 0).toLocaleString('en-IN')}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5" onClick={(e) => e.stopPropagation()}>
                        <select
                          value={b.status}
                          onChange={(e) => handleStatusChange(b.id, e.target.value)}
                          className={`rounded-[10px] border border-slate-200 px-2.5 py-1 text-[10px] font-bold uppercase outline-none ${STATUS_STYLES[b.status] || 'bg-white'}`}
                        >
                          {STATUS_OPTIONS.map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-right" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          onClick={() => handleDelete(b.id)}
                          className="rounded-[10px] p-1.5 text-rose-600 transition hover:bg-rose-50"
                          title="Delete booking"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <div className="border-t border-slate-100 p-3">
            <Pagination
              currentPage={page}
              totalItems={filteredBookings.length}
              pageSize={PAGE_SIZE}
              onPageChange={setPage}
            />
          </div>
        </div>

        {/* Booking Inspector Card */}
        <div className="rounded-[10px] border border-slate-200/80 border-t-4 border-t-[#0F2744] bg-white p-5 shadow-[0_6px_22px_rgba(15,39,68,0.08)]">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-base font-extrabold text-[#0F2744]">Booking Inspector</h3>
            {selected && (
              <span className={`rounded-[10px] px-2 py-0.5 text-[10px] font-bold uppercase ${STATUS_STYLES[selected.status] || 'bg-slate-100'}`}>
                {selected.status}
              </span>
            )}
          </div>

          {selected ? (
            <>
              {showVehicleInfo && matchedVehicle && (
                <div className="mt-4 overflow-hidden rounded-[10px] border border-slate-200/80 bg-[#F8FAFC]">
                  {matchedVehicle.imageUrl && (
                    <div className="relative h-40 w-full overflow-hidden bg-slate-100">
                      <img
                        src={matchedVehicle.imageUrl}
                        alt={matchedVehicle.title || 'Vehicle'}
                        className="h-full w-full object-cover"
                      />
                      {(matchedVehicle.type || matchedVehicle.category) && (
                        <span className="absolute left-2.5 top-2.5 rounded-[10px] bg-[#0F2744]/90 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                          {matchedVehicle.type || matchedVehicle.category}
                        </span>
                      )}
                    </div>
                  )}
                  <div className="flex items-center justify-between gap-2 px-3 py-2">
                    <p className="truncate text-xs font-extrabold text-[#0F2744]">
                      {matchedVehicle.title || matchedVehicle.name}
                    </p>
                    {Number(matchedVehicle.pricePerKm) > 0 && (
                      <span className="shrink-0 text-[11px] font-bold text-[#1B4978]">
                        ₹{matchedVehicle.pricePerKm}/km
                      </span>
                    )}
                  </div>
                </div>
              )}

              {isPackageMode && matchedPackage && (
                <div className="mt-4 overflow-hidden rounded-[10px] border border-slate-200/80 bg-[#F8FAFC]">
                  {(matchedPackage.imageUrl || matchedPackage.image) && (
                    <div className="relative h-40 w-full overflow-hidden bg-slate-100">
                      <img
                        src={matchedPackage.imageUrl || matchedPackage.image}
                        alt={matchedPackage.title || 'Package'}
                        className="h-full w-full object-cover"
                      />
                      {matchedPackage.duration && (
                        <span className="absolute left-2.5 top-2.5 rounded-[10px] bg-[#0F2744]/90 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                          {matchedPackage.duration}
                        </span>
                      )}
                    </div>
                  )}
                  <div className="flex items-center justify-between gap-2 px-3 py-2">
                    <p className="truncate text-xs font-extrabold text-[#0F2744]">
                      {matchedPackage.title}
                    </p>
                    {Number(matchedPackage.price || matchedPackage.startingPrice) > 0 && (
                      <span className="shrink-0 text-[11px] font-bold text-[#1B4978]">
                        ₹{Number(matchedPackage.price || matchedPackage.startingPrice).toLocaleString('en-IN')}
                      </span>
                    )}
                  </div>
                </div>
              )}

              <dl className="mt-4 divide-y divide-slate-100 text-xs">
              {[
                ['Booking ID', selected.bookingRef, true],
                ['Service', `${selected.serviceType?.toUpperCase() || '-'}${selected.tripSubType ? ` • ${selected.tripSubType.replace(/_/g, ' ').toUpperCase()}` : ''}${selected.bookingMode ? ` (${selected.bookingMode})` : ''}`],
                selected.packageTitle || matchedPackage?.title
                  ? ['Package', selected.packageTitle || matchedPackage?.title]
                  : null,
                ['Customer', `${selected.customerName} • ${selected.customerMobile}`],
                selected.customerEmail ? ['Email', selected.customerEmail] : null,
                ['Pickup', selected.pickupLocation],
                ['Drop', selected.dropLocation || 'N/A'],
                ['Date & Time', `${selected.pickupDate || '-'} ${selected.pickupTime || ''}`],
                ['Passengers', selected.passengers],
                ['Total Fare', `₹${Number(selected.payableAmount || selected.estimatedFare || 0).toLocaleString('en-IN')}`],
                ['Payment', `${selected.paymentStatus?.toUpperCase() || 'UNPAID'}${selected.paymentRef ? ` (${selected.paymentRef})` : ''}`],
                selected.additionalRequirements ? ['Notes', selected.additionalRequirements] : null,
              ]
                .filter(Boolean)
                .map(([label, value, isMono]) => (
                  <div key={label} className="flex items-start justify-between gap-3 py-2.5">
                    <dt className="shrink-0 font-semibold text-slate-500">{label}</dt>
                    <dd className={`text-right font-semibold text-[#0F2744] ${isMono ? 'font-mono' : ''}`}>
                      {value}
                    </dd>
                  </div>
                ))}
            </dl>
            {showVehicleInfo && (
              <div className="mt-4 border-t border-slate-100 pt-4">
                <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                  Update Price (₹)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={0}
                    value={fareInput}
                    onChange={(e) => setFareInput(e.target.value)}
                    className="h-9 flex-1 rounded-[10px] border border-slate-200 bg-white px-3 text-xs font-bold text-[#0F2744] outline-none focus:border-[#1B4978] focus:ring-2 focus:ring-[#1B4978]/15"
                  />
                  <button
                    type="button"
                    onClick={handleSaveFare}
                    disabled={savingFare}
                    className="h-9 rounded-[10px] bg-[#0F2744] px-4 text-xs font-bold text-white transition hover:bg-[#1B4978] disabled:opacity-60"
                  >
                    {savingFare ? 'Saving...' : 'Save'}
                  </button>
                </div>
                {fareSaved && (
                  <p className="mt-1.5 text-[11px] font-semibold text-emerald-600">
                    Price updated successfully!
                  </p>
                )}
              </div>
            )}
            </>
          ) : (
            <p className="mt-4 text-xs text-slate-500">
              Click any booking row to inspect full details.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
