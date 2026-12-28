import { useState, useEffect } from 'react';
import { bookingService } from '../../services/bookingService';
import { adminService } from '../../services/adminService';

const STATUS_OPTIONS = ['pending', 'confirmed', 'assigned', 'completed', 'cancelled'];

export function AdminBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [filter, setFilter] = useState('');
  const [selected, setSelected] = useState(null);

  const load = () => {
    bookingService.getBookings(filter ? { status: filter } : {}).then((r) => setBookings(r?.data || []));
  };

  useEffect(() => {
    load();
  }, [filter]);

  const handleStatusChange = async (id, status) => {
    await bookingService.updateBookingStatus(id, { status });
    load();
    if (selected?.id === id) setSelected((p) => ({ ...p, status }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-xl font-extrabold text-[#0F2744]">Booking Details & Status</h2>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="input-field max-w-[200px]"
        >
          <option value="">All Statuses</option>
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>{s.toUpperCase()}</option>
          ))}
        </select>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card-surface overflow-x-auto lg:col-span-2">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-4 py-3">Ref</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Schedule</th>
                <th className="px-4 py-3">Vehicle</th>
                <th className="px-4 py-3">Fare</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {bookings.map((b) => (
                <tr
                  key={b.id}
                  onClick={() => setSelected(b)}
                  className={`cursor-pointer hover:bg-slate-50 ${selected?.id === b.id ? 'bg-amber-50/60' : ''}`}
                >
                  <td className="px-4 py-3 font-bold text-[#0F2744]">{b.bookingRef}</td>
                  <td className="px-4 py-3">
                    <p className="font-semibold">{b.customerName}</p>
                    <p className="text-[11px] text-slate-500">{b.customerMobile}</p>
                  </td>
                  <td className="px-4 py-3">{b.pickupDate} {b.pickupTime}</td>
                  <td className="px-4 py-3 uppercase">{b.vehicleCategory}</td>
                  <td className="px-4 py-3 font-bold">₹{Number(b.payableAmount || b.estimatedFare).toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                    <select
                      value={b.status}
                      onChange={(e) => handleStatusChange(b.id, e.target.value)}
                      className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-bold uppercase"
                    >
                      {STATUS_OPTIONS.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="card-surface p-5">
          <h3 className="font-display text-base font-bold text-[#0F2744]">Booking Inspector</h3>
          {selected ? (
            <div className="mt-4 space-y-2.5 text-xs">
              <p><strong>Ref:</strong> {selected.bookingRef}</p>
              <p><strong>Service:</strong> {selected.serviceType?.toUpperCase()} ({selected.tripSubType || 'standard'})</p>
              <p><strong>Pickup:</strong> {selected.pickupLocation}</p>
              <p><strong>Drop:</strong> {selected.dropLocation || 'N/A'}</p>
              <p><strong>Passengers:</strong> {selected.passengers}</p>
              <p><strong>Email:</strong> {selected.customerEmail}</p>
              <p><strong>Notes:</strong> {selected.additionalRequirements || 'None'}</p>
              <p><strong>Payment:</strong> {selected.paymentStatus?.toUpperCase()} ({selected.paymentRef || 'Pending'})</p>
            </div>
          ) : (
            <p className="mt-4 text-xs text-slate-500">Click any booking row to inspect full details.</p>
          )}
        </div>
      </div>
    </div>
  );
}

export function AdminPaymentsPage() {
  const [txns, setTxns] = useState([]);

  useEffect(() => {
    adminService.getTransactions().then((r) => setTxns(r?.data || []));
  }, []);

  return (
    <div className="space-y-5">
      <h2 className="font-display text-xl font-extrabold text-[#0F2744]">Payments & Transactions</h2>
      <div className="card-surface overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 text-slate-500">
            <tr>
              <th className="px-5 py-3">Booking Ref</th>
              <th className="px-5 py-3">Customer</th>
              <th className="px-5 py-3">Provider</th>
              <th className="px-5 py-3">Order / Payment ID</th>
              <th className="px-5 py-3">Amount</th>
              <th className="px-5 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {txns.map((t) => (
              <tr key={t.id}>
                <td className="px-5 py-3 font-bold text-[#0F2744]">{t.bookingRef}</td>
                <td className="px-5 py-3">{t.customerName}</td>
                <td className="px-5 py-3 uppercase font-semibold">{t.provider}</td>
                <td className="px-5 py-3 font-mono text-[11px]">
                  {t.providerOrderId} / {t.providerPaymentId || '-'}
                </td>
                <td className="px-5 py-3 font-bold">₹{Number(t.amount).toLocaleString('en-IN')}</td>
                <td className="px-5 py-3">
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold uppercase text-emerald-800">
                    {t.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
