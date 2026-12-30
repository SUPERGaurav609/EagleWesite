import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarCheck,
  IndianRupee,
  Car,
  Inbox,
  Compass,
  MapPin,
  Route as RouteIcon,
  IdCard,
  MessageSquareHeart,
  Image as ImageIcon,
  Flag,
  HelpCircle,
  ArrowRight,
  BarChart3,
  PieChart,
  RefreshCw,
} from 'lucide-react';
import { dashboardService } from '../../services/dashboardService';

const STATUS_META = {
  pending: { label: 'Pending', badge: 'bg-amber-100 text-amber-800', bar: '#F59E0B' },
  confirmed: { label: 'Confirmed', badge: 'bg-blue-100 text-blue-800', bar: '#3B82F6' },
  assigned: { label: 'Assigned', badge: 'bg-indigo-100 text-indigo-800', bar: '#6366F1' },
  processing: { label: 'Processing', badge: 'bg-cyan-100 text-cyan-800', bar: '#06B6D4' },
  started: { label: 'Started', badge: 'bg-purple-100 text-purple-800', bar: '#8B5CF6' },
  completed: { label: 'Completed', badge: 'bg-emerald-100 text-emerald-800', bar: '#10B981' },
  rejected: { label: 'Rejected', badge: 'bg-red-100 text-red-800', bar: '#EF4444' },
  cancelled: { label: 'Cancelled', badge: 'bg-rose-100 text-rose-700', bar: '#F43F5E' },
};

const TYPE_LINKS = {
  packages: '/admin/bookings',
  fleet: '/admin/fleet-bookings',
  routes: '/admin/route-bookings',
  trips: '/admin/trip-bookings',
};

function CategoryDonutChart({ items, total }) {
  const size = 180;
  const stroke = 24;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;

  const safeTotal = total > 0 ? total : 1;
  let offset = 0;

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center sm:justify-around">
      <div className="relative h-[180px] w-[180px] shrink-0">
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#EDF2F7"
            strokeWidth={stroke}
          />
          {total > 0 &&
            items.map((item) => {
              const frac = item.count / safeTotal;
              const dash = frac * circumference;
              const segOffset = offset;
              offset += dash;
              if (item.count === 0) return null;
              return (
                <circle
                  key={item.key}
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  fill="none"
                  stroke={item.color}
                  strokeWidth={stroke}
                  strokeDasharray={`${dash} ${circumference - dash}`}
                  strokeDashoffset={-segOffset}
                  strokeLinecap="butt"
                  className="transition-all duration-500"
                />
              );
            })}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-3xl font-extrabold text-[#0F2744]">{total}</span>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Bookings
          </span>
        </div>
      </div>

      <div className="w-full space-y-2.5 sm:max-w-[200px]">
        {items.map((item) => {
          const pct = total > 0 ? Math.round((item.count / total) * 100) : 0;
          return (
            <Link
              key={item.key}
              to={TYPE_LINKS[item.key] || '/admin/bookings'}
              className="flex items-center justify-between gap-2 rounded-[10px] border border-slate-100 bg-[#F8FAFC] px-3 py-2 text-xs transition hover:border-[#1B4978]/30 hover:bg-white"
            >
              <span className="flex items-center gap-2 font-semibold text-[#0F2744]">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: item.color }}
                />
                {item.label}
              </span>
              <span className="font-extrabold text-[#1B4978]">
                {item.count} <span className="text-[10px] font-semibold text-slate-400">({pct}%)</span>
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

function DailyTrendBarChart({ data, metric }) {
  const [hovered, setHovered] = useState(null);
  const values = data.map((d) => (metric === 'revenue' ? d.revenue : d.bookings));
  const maxVal = Math.max(...values, 1);

  return (
    <div className="mt-4">
      <div className="flex h-56 items-end justify-between gap-2 border-b border-slate-200 px-1 pb-2 sm:gap-4 sm:px-3">
        {data.map((d, idx) => {
          const val = metric === 'revenue' ? d.revenue : d.bookings;
          const pct = Math.max(val > 0 ? 10 : 3, Math.round((val / maxVal) * 100));
          const isHov = hovered === idx;
          return (
            <div
              key={d.date}
              onMouseEnter={() => setHovered(idx)}
              onMouseLeave={() => setHovered(null)}
              className="relative flex h-full flex-1 flex-col items-center justify-end"
            >
              {isHov && (
                <div className="pointer-events-none absolute -top-2 z-10 -translate-y-full whitespace-nowrap rounded-[10px] bg-[#0F2744] px-2.5 py-1.5 text-[10px] font-bold text-white shadow-lg">
                  <div>{d.label}</div>
                  <div className="text-[#C8962E]">
                    {metric === 'revenue'
                      ? `₹${val.toLocaleString('en-IN')}`
                      : `${val} Booking${val === 1 ? '' : 's'}`}
                  </div>
                </div>
              )}
              <span className="mb-1 text-[10px] font-bold text-slate-500">
                {val > 0
                  ? metric === 'revenue'
                    ? `₹${val >= 1000 ? `${(val / 1000).toFixed(1)}k` : val}`
                    : val
                  : ''}
              </span>
              <div
                className={`w-full max-w-[44px] rounded-t-[5px] transition-all duration-300 ${
                  val > 0
                    ? metric === 'revenue'
                      ? 'bg-gradient-to-t from-[#0F2744] to-[#1B4978] hover:from-[#C8962E] hover:to-[#E2B54E]'
                      : 'bg-gradient-to-t from-[#1B4978] to-[#3B82F6] hover:from-[#C8962E] hover:to-[#E2B54E]'
                    : 'bg-slate-100'
                }`}
                style={{ height: `${pct}%` }}
              />
            </div>
          );
        })}
      </div>
      <div className="mt-2 flex items-center justify-between gap-2 px-1 sm:gap-4 sm:px-3">
        {data.map((d) => (
          <div key={d.date} className="flex-1 truncate text-center text-[10px] font-semibold text-slate-500">
            {d.label}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [chartMetric, setChartMetric] = useState('bookings');

  const loadStats = () => {
    setLoading(true);
    setError('');
    dashboardService
      .getDashboardStats()
      .then((res) => setData(res?.data || null))
      .catch((err) => setError(err?.message || 'Unable to load dashboard stats.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadStats();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-sm font-semibold text-slate-500">
        Loading live dashboard analytics...
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-[10px] border border-rose-200 bg-rose-50 p-6 text-center">
        <p className="text-sm font-bold text-rose-700">
          {error || 'Dashboard API response failed. Please make sure backend server is running.'}
        </p>
        <button
          type="button"
          onClick={loadStats}
          className="mt-3 inline-flex items-center gap-1.5 rounded-[10px] bg-[#0F2744] px-4 py-2 text-xs font-bold text-white"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Retry
        </button>
      </div>
    );
  }

  const { summary, bookingsByType, bookingsByStatus, dailyTrend, recentBookings } = data;

  const kpiCards = [
    {
      label: 'Total Bookings',
      value: summary.totalBookings,
      sub: `${summary.pendingBookings} Pending • ${summary.completedBookings} Completed`,
      icon: CalendarCheck,
      to: '/admin/bookings',
      accent: 'border-t-[#0F2744]',
    },
    {
      label: 'Estimated Revenue',
      value: `₹${Number(summary.totalRevenue || 0).toLocaleString('en-IN')}`,
      sub: 'Excludes cancelled & rejected',
      icon: IndianRupee,
      to: '/admin/bookings',
      accent: 'border-t-[#C8962E]',
    },
    {
      label: 'Active Fleet',
      value: summary.activeVehicles,
      sub: `${summary.totalVehicles} Total vehicles listed`,
      icon: Car,
      to: '/admin/vehicles',
      accent: 'border-t-[#1B4978]',
    },
    {
      label: 'Tour Packages',
      value: summary.activePackages,
      sub: `${summary.totalPackages} Total packages`,
      icon: Compass,
      to: '/admin/packages',
      accent: 'border-t-emerald-600',
    },
    {
      label: 'Cities & Routes',
      value: `${summary.totalCities} / ${summary.totalRoutes}`,
      sub: `${summary.popularRoutes} Popular routes`,
      icon: RouteIcon,
      to: '/admin/routes',
      accent: 'border-t-indigo-600',
    },
    {
      label: 'Open Enquiries',
      value: summary.openEnquiries,
      sub: `${summary.totalEnquiries} Total enquiries`,
      icon: Inbox,
      to: '/admin/enquiries',
      accent: 'border-t-rose-500',
    },
  ];

  const inventoryCards = [
    { label: 'Driver Apps', value: summary.totalDrivers, sub: `${summary.pendingDrivers} Pending`, icon: IdCard, to: '/admin/drivers' },
    { label: 'Reviews', value: summary.totalReviews, sub: `${summary.pendingReviews} Pending`, icon: MessageSquareHeart, to: '/admin/reviews' },
    { label: 'Cities', value: summary.totalCities, sub: `${summary.activeCities} Active`, icon: MapPin, to: '/admin/cities' },
    { label: 'Banners', value: summary.totalBanners, sub: 'Homepage slider', icon: Flag, to: '/admin/banners' },
    { label: 'Gallery', value: summary.totalGallery, sub: 'Uploaded photos', icon: ImageIcon, to: '/admin/gallery' },
    { label: 'FAQs', value: summary.totalFaqs, sub: 'Live on website', icon: HelpCircle, to: '/admin/faqs' },
  ];

  return (
    <div
      className="space-y-6"
      style={{ fontFamily: "'Roboto Variable', 'Roboto', system-ui, sans-serif" }}
    >
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-[#0F2744]">
            Dashboard Overview
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Real-time analytics powered by Master Dashboard API (`/api/dashboard`).
          </p>
        </div>
        <button
          type="button"
          onClick={loadStats}
          className="inline-flex items-center gap-1.5 rounded-[10px] border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-[#0F2744] shadow-sm transition hover:border-[#1B4978] hover:bg-[#EDF3FA]"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Refresh Data
        </button>
      </div>

      {/* Top KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {kpiCards.map((c) => {
          const Icon = c.icon;
          return (
            <Link
              key={c.label}
              to={c.to}
              className={`rounded-[10px] border border-slate-200/80 border-t-4 ${c.accent} bg-white p-4 shadow-[0_4px_16px_rgba(15,39,68,0.06)] transition hover:-translate-y-0.5 hover:shadow-[0_10px_24px_rgba(15,39,68,0.12)]`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  {c.label}
                </span>
                <Icon className="h-4 w-4 shrink-0 text-[#C8962E]" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-[#0F2744]">{c.value}</p>
              <p className="mt-1 truncate text-[11px] font-medium text-slate-500">{c.sub}</p>
            </Link>
          );
        })}
      </div>

      {/* Charts Row: Bar Chart + Donut Chart */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* 7-Day Trend Bar Chart */}
        <div className="rounded-[10px] border border-slate-200/80 border-t-4 border-t-[#0F2744] bg-white p-5 shadow-[0_6px_22px_rgba(15,39,68,0.08)] sm:p-6 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-[#1B4978]" />
              <div>
                <h3 className="text-base font-extrabold text-[#0F2744]">
                  Last 7 Days Activity
                </h3>
                <p className="text-[11px] text-slate-500">
                  Daily {chartMetric === 'revenue' ? 'estimated revenue (₹)' : 'booking volume'}
                </p>
              </div>
            </div>

            <div className="inline-flex rounded-[10px] border border-slate-200 bg-slate-50 p-0.5 text-xs font-bold">
              <button
                type="button"
                onClick={() => setChartMetric('bookings')}
                className={`rounded-[4px] px-3 py-1 transition ${
                  chartMetric === 'bookings'
                    ? 'bg-[#0F2744] text-white'
                    : 'text-slate-600 hover:text-[#0F2744]'
                }`}
              >
                Bookings
              </button>
              <button
                type="button"
                onClick={() => setChartMetric('revenue')}
                className={`rounded-[4px] px-3 py-1 transition ${
                  chartMetric === 'revenue'
                    ? 'bg-[#0F2744] text-white'
                    : 'text-slate-600 hover:text-[#0F2744]'
                }`}
              >
                Revenue
              </button>
            </div>
          </div>

          <DailyTrendBarChart data={dailyTrend} metric={chartMetric} />
        </div>

        {/* Booking Categories Donut Diagram */}
        <div className="rounded-[10px] border border-slate-200/80 border-t-4 border-t-[#C8962E] bg-white p-5 shadow-[0_6px_22px_rgba(15,39,68,0.08)] sm:p-6">
          <div className="mb-4 flex items-center gap-2">
            <PieChart className="h-5 w-5 text-[#C8962E]" />
            <div>
              <h3 className="text-base font-extrabold text-[#0F2744]">
                Bookings by Type
              </h3>
              <p className="text-[11px] text-slate-500">Distribution across modules</p>
            </div>
          </div>

          <CategoryDonutChart items={bookingsByType} total={summary.totalBookings} />
        </div>
      </div>

      {/* Middle Row: Status Pipeline Diagram + Inventory Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Booking Status Diagram */}
        <div className="rounded-[10px] border border-slate-200/80 bg-white p-5 shadow-[0_6px_22px_rgba(15,39,68,0.07)] sm:p-6 lg:col-span-2">
          <h3 className="text-base font-extrabold text-[#0F2744]">
            Booking Status Breakdown
          </h3>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Live pipeline across all {summary.totalBookings} bookings
          </p>

          <div className="mt-5 grid gap-3.5 sm:grid-cols-2">
            {bookingsByStatus.map((item) => {
              const meta = STATUS_META[item.status] || {
                label: item.status,
                bar: '#64748B',
              };
              const pct =
                summary.totalBookings > 0
                  ? Math.round((item.count / summary.totalBookings) * 100)
                  : 0;
              return (
                <div key={item.status} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold capitalize text-[#0F2744]">{meta.label}</span>
                    <span className="font-extrabold text-slate-600">
                      {item.count} <span className="font-medium text-slate-400">({pct}%)</span>
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${item.count > 0 ? Math.max(6, pct) : 0}%`,
                        backgroundColor: meta.bar,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Platform Modules Overview */}
        <div className="rounded-[10px] border border-slate-200/80 bg-white p-5 shadow-[0_6px_22px_rgba(15,39,68,0.07)] sm:p-6">
          <h3 className="text-base font-extrabold text-[#0F2744]">Platform Modules</h3>
          <p className="mt-0.5 text-[11px] text-slate-500">Quick inventory overview</p>

          <div className="mt-4 grid grid-cols-2 gap-3">
            {inventoryCards.map((m) => {
              const Icon = m.icon;
              return (
                <Link
                  key={m.label}
                  to={m.to}
                  className="rounded-[10px] border border-slate-200/80 bg-[#F8FAFC] p-3 transition hover:border-[#1B4978]/40 hover:bg-white"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-500">{m.label}</span>
                    <Icon className="h-3.5 w-3.5 text-[#1B4978]" />
                  </div>
                  <p className="mt-1 text-xl font-extrabold text-[#0F2744]">{m.value}</p>
                  <p className="truncate text-[10px] font-medium text-slate-400">{m.sub}</p>
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Row: Recent Bookings + Quick Shortcuts */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="overflow-hidden rounded-[10px] border border-slate-200/80 bg-white shadow-[0_6px_22px_rgba(15,39,68,0.07)] lg:col-span-2">
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
            <h3 className="text-base font-extrabold text-[#0F2744]">Recent Bookings</h3>
            <Link
              to="/admin/bookings"
              className="text-xs font-bold text-[#1B4978] hover:underline"
            >
              View All →
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3">Ref</th>
                  <th className="px-5 py-3">Customer</th>
                  <th className="px-5 py-3">Service / Route</th>
                  <th className="px-5 py-3">Fare</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentBookings.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-5 py-8 text-center text-slate-400">
                      No bookings yet.
                    </td>
                  </tr>
                ) : (
                  recentBookings.map((b) => {
                    const meta = STATUS_META[b.status] || {
                      badge: 'bg-slate-100 text-slate-700',
                    };
                    return (
                      <tr key={b.id} className="hover:bg-slate-50">
                        <td className="whitespace-nowrap px-5 py-3 font-mono font-bold text-[#0F2744]">
                          {b.bookingRef}
                        </td>
                        <td className="whitespace-nowrap px-5 py-3 font-semibold text-slate-800">
                          {b.customerName}
                        </td>
                        <td className="px-5 py-3 text-slate-600">
                          <span className="font-bold uppercase text-[#1B4978]">
                            {b.packageTitle ? 'PACKAGE' : b.serviceType}
                          </span>{' '}
                          • {b.pickupLocation}
                          {b.dropLocation ? ` → ${b.dropLocation}` : ''}
                        </td>
                        <td className="whitespace-nowrap px-5 py-3 font-bold text-[#0F2744]">
                          ₹{Number(b.payableAmount || 0).toLocaleString('en-IN')}
                        </td>
                        <td className="whitespace-nowrap px-5 py-3">
                          <span
                            className={`rounded-[10px] px-2 py-0.5 text-[10px] font-bold uppercase ${meta.badge}`}
                          >
                            {b.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-3 rounded-[10px] border border-slate-200/80 bg-white p-6 shadow-[0_6px_22px_rgba(15,39,68,0.07)]">
          <h3 className="text-base font-extrabold text-[#0F2744]">Quick Admin Shortcuts</h3>
          {[
            { label: 'Tour Packages', to: '/admin/packages' },
            { label: 'Package Bookings', to: '/admin/bookings' },
            { label: 'Fleet Bookings', to: '/admin/fleet-bookings' },
            { label: 'Route Bookings', to: '/admin/route-bookings' },
            { label: 'Trip Bookings', to: '/admin/trip-bookings' },
            { label: 'Manage Cities & Blogs', to: '/admin/cities' },
            { label: 'Manage Outstation Routes', to: '/admin/routes' },
          ].map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="flex items-center justify-between rounded-[10px] border border-slate-200/80 bg-[#F8FAFC] px-4 py-2.5 text-xs font-bold text-[#0F2744] transition hover:border-[#1B4978] hover:bg-[#EDF3FA]"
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
