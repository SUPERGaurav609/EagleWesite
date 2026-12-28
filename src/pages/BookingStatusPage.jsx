import { useState, useEffect } from 'react';
import { Search, CreditCard, CheckCircle2 } from 'lucide-react';
import SeoHead from '../components/seo/SeoHead';
import { bookingService } from '../services/bookingService';
import { paymentAdapter } from '../services/paymentAdapter';

export default function BookingStatusPage() {
  const [query, setQuery] = useState('');
  const [bookings, setBookings] = useState([]);
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState('');
  const [paying, setPaying] = useState(false);

  const loadBookings = () => {
    bookingService.getBookings().then((r) => {
      const list = r?.data || [];
      setBookings(list);
      if (list.length && !selected) setSelected(list[0]);
    });
  };

  useEffect(() => {
    loadBookings();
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

  const handlePayNow = async (provider) => {
    if (!selected) return;
    setPaying(true);
    try {
      const orderRes = await paymentAdapter.createOrder({
        bookingId: selected.id,
        bookingRef: selected.bookingRef,
        amount: selected.payableAmount || selected.estimatedFare,
        provider,
      });
      const verifyRes = await paymentAdapter.verifyPayment({
        bookingId: selected.id,
        bookingRef: selected.bookingRef,
        customerName: selected.customerName,
        amount: selected.payableAmount || selected.estimatedFare,
        provider,
        orderId: orderRes.data.orderId,
      });
      await bookingService.updateBookingStatus(selected.id, {
        paymentStatus: 'paid',
        paymentProvider: provider,
        paymentRef: verifyRes.data.paymentId,
        status: 'confirmed',
      });
      const updated = {
        ...selected,
        paymentStatus: 'paid',
        paymentProvider: provider,
        paymentRef: verifyRes.data.paymentId,
        status: 'confirmed',
      };
      setSelected(updated);
      loadBookings();
    } finally {
      setPaying(false);
    }
  };

  return (
    <>
      <SeoHead
        title="Track Booking & Payment Status | EAGLE CABS"
        description="Look up your EAGLE CABS booking reference, chauffeur dispatch status, and complete online payment."
        robots="noindex, follow"
      />
      <section className="bg-[#0F2744] py-12 text-white">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <h1 className="font-display text-3xl font-extrabold">Booking & Payment Status</h1>
          <form onSubmit={handleLookup} className="mt-5 flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              placeholder="Enter Booking Reference (e.g. EC-2026-1041)"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="input-field max-w-md text-slate-900"
            />
            <button type="submit" className="btn-gold font-bold">
              <Search className="h-4 w-4" /> Lookup Booking
            </button>
          </form>
          {error && <p className="mt-2 text-xs text-rose-300">{error}</p>}
        </div>
      </section>

      <section className="py-12">
        <div className="mx-auto grid max-w-5xl gap-8 px-4 sm:px-6 lg:grid-cols-3 lg:px-8">
          <div className="space-y-3">
            <h2 className="font-display text-sm font-bold uppercase tracking-wider text-slate-500">
              Recent Bookings
            </h2>
            {bookings.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => setSelected(b)}
                className={`card-surface w-full p-4 text-left transition ${
                  selected?.id === b.id ? 'border-2 border-[#C8962E]' : ''
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-display font-bold text-[#0F2744]">{b.bookingRef}</span>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold uppercase text-slate-700">
                    {b.status}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  {b.pickupLocation} {b.dropLocation ? `→ ${b.dropLocation}` : ''}
                </p>
              </button>
            ))}
          </div>

          <div className="lg:col-span-2">
            {selected ? (
              <div className="card-surface p-6 sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <span className="text-xs font-semibold text-slate-500">Booking Reference</span>
                    <h2 className="font-display text-2xl font-extrabold text-[#0F2744]">
                      {selected.bookingRef}
                    </h2>
                  </div>
                  <div className="flex gap-2">
                    <span className="rounded-full bg-navy-50 px-3 py-1 text-xs font-bold uppercase text-[#0F2744]">
                      Trip: {selected.status}
                    </span>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold uppercase ${
                        selected.paymentStatus === 'paid'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      Payment: {selected.paymentStatus}
                    </span>
                  </div>
                </div>

                <div className="mt-6 grid gap-4 text-sm sm:grid-cols-2">
                  <div>
                    <p className="text-xs text-slate-400">Customer</p>
                    <p className="font-semibold">{selected.customerName} ({selected.customerMobile})</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">Vehicle & Service</p>
                    <p className="font-semibold uppercase">
                      {selected.serviceType} • {selected.vehicleCategory}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">Pickup</p>
                    <p className="font-semibold">{selected.pickupLocation}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">Schedule</p>
                    <p className="font-semibold">{selected.pickupDate} at {selected.pickupTime}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">Payable Fare</p>
                    <p className="font-display text-xl font-extrabold text-[#0F2744]">
                      ₹{Number(selected.payableAmount || selected.estimatedFare).toLocaleString('en-IN')}
                    </p>
                  </div>
                  {selected.paymentRef && (
                    <div>
                      <p className="text-xs text-slate-400">Payment Reference</p>
                      <p className="font-mono text-xs font-semibold text-emerald-700">
                        {selected.paymentRef} ({selected.paymentProvider})
                      </p>
                    </div>
                  )}
                </div>

                {selected.paymentStatus !== 'paid' ? (
                  <div className="mt-6 flex flex-wrap gap-3 border-t border-slate-100 pt-5">
                    <button
                      type="button"
                      disabled={paying}
                      onClick={() => handlePayNow('razorpay')}
                      className="btn-primary"
                    >
                      <CreditCard className="h-4 w-4 text-[#C8962E]" />
                      {paying ? 'Processing...' : 'Complete via Razorpay'}
                    </button>
                    <button
                      type="button"
                      disabled={paying}
                      onClick={() => handlePayNow('stripe')}
                      className="btn-outline"
                    >
                      <CreditCard className="h-4 w-4" />
                      Complete via Stripe
                    </button>
                  </div>
                ) : (
                  <div className="mt-6 flex items-center gap-2 rounded-xl bg-emerald-50 p-4 text-sm font-semibold text-emerald-800">
                    <CheckCircle2 className="h-5 w-5" />
                    Payment completed. Dispatch team has confirmed your trip!
                  </div>
                )}
              </div>
            ) : (
              <div className="card-surface p-8 text-center text-slate-500">
                Select a booking or enter a Booking Reference ID above.
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
