import { useState } from 'react';
import { Navigate, NavLink, Outlet, useNavigate, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  CalendarCheck,
  CreditCard,
  Car,
  Layers,
  IndianRupee,
  Route as RouteIcon,
  Compass,
  MapPin,
  Image as ImageIcon,
  Inbox,
  MessageSquareHeart,
  Palette,
  Flag,
  Tag,
  Globe,
  Bell,
  UserCog,
  LogOut,
  Menu,
  X,
  ExternalLink,
} from 'lucide-react';
import BrandLogo from '../common/BrandLogo';
import SeoHead from '../seo/SeoHead';
import { authService } from '../../services/authService';

const ADMIN_NAV = [
  { label: 'Dashboard', to: '/admin', icon: LayoutDashboard, end: true },
  { label: 'Bookings & Status', to: '/admin/bookings', icon: CalendarCheck },
  { label: 'Payments & Txns', to: '/admin/payments', icon: CreditCard },
  { label: 'Cab / Vehicle', to: '/admin/vehicles', icon: Car },
  { label: 'Vehicle Category', to: '/admin/categories', icon: Layers },
  { label: 'Pricing & Tariffs', to: '/admin/pricing', icon: IndianRupee },
  { label: 'Outstation Routes', to: '/admin/routes', icon: RouteIcon },
  { label: 'Tour Packages', to: '/admin/packages', icon: Compass },
  { label: 'Destinations / Cities', to: '/admin/destinations', icon: MapPin },
  { label: 'Gallery', to: '/admin/gallery', icon: ImageIcon },
  { label: 'Enquiries', to: '/admin/enquiries', icon: Inbox },
  { label: 'Reviews Moderation', to: '/admin/reviews', icon: MessageSquareHeart },
  { label: 'Homepage & Logo', to: '/admin/homepage', icon: Palette },
  { label: 'Banners', to: '/admin/banners', icon: Flag },
  { label: 'Offers & Promos', to: '/admin/offers', icon: Tag },
  { label: 'SEO Content & Audit', to: '/admin/seo', icon: Globe },
  { label: 'Notifications', to: '/admin/notifications', icon: Bell },
  { label: 'Profile & Password', to: '/admin/profile', icon: UserCog },
];

export default function AdminLayout() {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (!authService.isAuthenticated()) {
    return <Navigate to="/admin/login" replace />;
  }

  const user = authService.getCurrentUser();

  const handleLogout = async () => {
    await authService.logout();
    navigate('/admin/login', { replace: true });
  };

  return (
    <>
      <SeoHead title="Admin Panel | EAGLE CABS" robots="noindex, nofollow" />
      <div className="flex min-h-screen bg-slate-100 text-slate-900">
        {/* Sidebar */}
        <aside
          className={`fixed inset-y-0 left-0 z-40 flex w-68 flex-col bg-[#0F2744] text-slate-200 transition-transform lg:static lg:translate-x-0 ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
            <BrandLogo variant="light" to="/admin" width={48} />
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="rounded-lg p-1 text-slate-300 lg:hidden"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
            {ADMIN_NAV.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition ${
                      isActive
                        ? 'bg-[#C8962E] text-slate-950 font-bold'
                        : 'text-slate-300 hover:bg-white/10 hover:text-white'
                    }`
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>

          <div className="border-t border-white/10 p-3">
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-white/10 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-rose-600"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          </div>
        </aside>

        {/* Main Content Area */}
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 sm:px-6">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="rounded-lg border border-slate-200 p-2 text-slate-700 lg:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div>
                <h1 className="font-display text-sm font-bold text-[#0F2744] sm:text-base">
                  Operations & Content Management
                </h1>
                <p className="text-[11px] text-slate-500">
                  Signed in as {user?.name} ({user?.role})
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Link
                to="/"
                target="_blank"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-[#0F2744] hover:bg-slate-50"
              >
                Live Site <ExternalLink className="h-3.5 w-3.5" />
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="hidden items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-rose-50 hover:text-rose-700 sm:inline-flex"
              >
                <LogOut className="h-3.5 w-3.5" /> Logout
              </button>
            </div>
          </header>

          <main className="flex-1 p-4 sm:p-6">
            <Outlet />
          </main>
        </div>
      </div>
    </>
  );
}
