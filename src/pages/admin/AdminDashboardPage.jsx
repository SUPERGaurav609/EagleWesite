import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CalendarCheck, IndianRupee, Car, Inbox, Compass, ArrowRight } from 'lucide-react';
import { adminService } from '../../services/adminService';

export default function AdminDashboardPage() {
  const [metrics, setMetrics] = useState(null);

  useEffect(() => {
    adminService.getDashboardMetrics().then((r) => setMetrics(r?.data || null));
  }, []);

  if (!metrics) return <div className="text-sm text-slate-500">Loading dashboard metrics...</div>;

  const cards = [
    { label: 'Total Bookings', value: metrics.totalBookings, sub: `${metrics.pendingBookings} Pending`, icon: CalendarCheck, to: '/admin/bookings' },
    { label: 'Captured Revenue', value: `₹${metrics.totalRevenue.toLocaleString('en-IN')}`, sub: 'Razorpay / Stripe', icon: IndianRupee, to: '/admin/payments' },
    { label: 'Active Vehicles', value: metrics.activeFleet, sub: `${metrics.activePackages} Tour Packages`, icon: Car, to: '/admin/vehicles' },
    { label: 'Open Enquiries', value: metrics.openEnquiries, sub: 'Customer / Driver / Contact', icon: Inbox, to: '/admin/enquiries' },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <Link key={c.label} to={c.to} className="card-surface p-5 transition hover:border-[#C8962E]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500">{c.label}</span>
                <Icon className="h-5 w-5 text-[#C8962E]" />
              </div>
              <p className="mt-2 font-display text-2xl font-extrabold text-[#0F2744]">{c.value}</p>
              <p className="mt-1 text-xs text-slate-500">{c.sub}</p>
            </Link>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card-surface overflow-hidden lg:col-span-2">
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
            <h2 className="font-display text-base font-bold text-[#0F2744]">Recent Bookings</h2>
            <Link to="/admin/bookings" className="text-xs font-bold text-[#C8962E] hover:underline">
              Manage All →
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="px-5 py-3">Ref</th>
                  <th className="px-5 py-3">Customer</th>
                  <th className="px-5 py-3">Service / Route</th>
                  <th className="px-5 py-3">Amount</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {metrics.recentBookings.map((b) => (
                  <tr key={b.id}>
                    <td className="px-5 py-3 font-bold text-[#0F2744]">{b.bookingRef}</td>
                    <td className="px-5 py-3">{b.customerName}</td>
                    <td className="px-5 py-3">
                      <span className="uppercase font-semibold">{b.serviceType}</span> • {b.pickupLocation}
                    </td>
                    <td className="px-5 py-3 font-bold">₹{Number(b.payableAmount || b.estimatedFare).toLocaleString('en-IN')}</td>
                    <td className="px-5 py-3">
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold uppercase">
                        {b.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card-surface space-y-3 p-6">
          <h2 className="font-display text-base font-bold text-[#0F2744]">Quick Admin Shortcuts</h2>
          {[
            { label: 'Edit Brand Logo & Site Settings', to: '/admin/homepage' },
            { label: 'Manage Fleet & Tariffs', to: '/admin/vehicles' },
            { label: 'Add / Edit Tour Packages', to: '/admin/packages' },
            { label: 'Moderate Customer Reviews', to: '/admin/reviews' },
            { label: 'Update Route SEO & Alt Audit', to: '/admin/seo' },
          ].map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3 text-xs font-semibold text-[#0F2744] hover:border-[#C8962E] hover:bg-amber-50/40"
            >
              <span>{item.label}</span>
              <ArrowRight className="h-4 w-4 text-[#C8962E]" />
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
