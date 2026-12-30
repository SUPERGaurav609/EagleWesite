import { useState, useRef, useEffect } from 'react';
import { Navigate, NavLink, Outlet, useNavigate, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  CalendarCheck,
  CalendarClock,
  Car,
  CarFront,
  Navigation,
  IdCard,
  Compass,
  Image as ImageIcon,
  Inbox,
  MessageSquareHeart,
  Flag,
  HelpCircle,
  FileText,
  MapPin,
  Route as RouteIcon,
  UserCog,
  LogOut,
  Menu,
  X,
  ExternalLink,
  ChevronDown,
  User,
} from 'lucide-react';
import BrandLogo from '../common/BrandLogo';
import SeoHead from '../seo/SeoHead';
import { authService } from '../../services/authService';

const ADMIN_NAV_GROUPS = [
  {
    title: 'Overview',
    items: [
      { label: 'Dashboard', to: '/admin', icon: LayoutDashboard, end: true },
    ],
  },
  {
    title: 'Bookings',
    items: [
      { label: 'Package Bookings', to: '/admin/bookings', icon: CalendarCheck },
      { label: 'Fleet Bookings', to: '/admin/fleet-bookings', icon: CarFront },
      { label: 'Route Bookings', to: '/admin/route-bookings', icon: Navigation },
      { label: 'Trip Bookings', to: '/admin/trip-bookings', icon: CalendarClock },
    ],
  },
  {
    title: 'Catalog & Routes',
    items: [
      { label: 'Tour Packages', to: '/admin/packages', icon: Compass },
      { label: 'Vehicles', to: '/admin/vehicles', icon: Car },
      { label: 'Cities', to: '/admin/cities', icon: MapPin },
      { label: 'Routes', to: '/admin/routes', icon: RouteIcon },
    ],
  },
  {
    title: 'Operations & Leads',
    items: [
      { label: 'Driver Applications', to: '/admin/drivers', icon: IdCard },
      { label: 'Contact & Enquiries', to: '/admin/enquiries', icon: Inbox },
      { label: 'Reviews', to: '/admin/reviews', icon: MessageSquareHeart },
    ],
  },
  {
    title: 'Website Content',
    items: [
      { label: 'Banners', to: '/admin/banners', icon: Flag },
      { label: 'Gallery', to: '/admin/gallery', icon: ImageIcon },
      { label: 'FAQs', to: '/admin/faqs', icon: HelpCircle },
      { label: 'Legal Pages', to: '/admin/legal', icon: FileText },
    ],
  },
  {
    title: 'Account',
    items: [
      { label: 'Profile', to: '/admin/profile', icon: UserCog },
    ],
  },
];

export default function AdminLayout() {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const profileMenuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target)) {
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (!authService.isAuthenticated()) {
    return <Navigate to="/admin/login" replace />;
  }

  const user = authService.getCurrentUser();
  const initials = (user?.name || 'AD')
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleLogout = async () => {
    await authService.logout();
    navigate('/admin/login', { replace: true });
  };

  return (
    <>
      <SeoHead title="Admin Panel | EAGLE CABS" robots="noindex, nofollow" />
      <div className="flex min-h-screen bg-slate-100 text-slate-900">
        {/* Mobile Backdrop */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-30 bg-slate-950/50 backdrop-blur-xs lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Fixed / Sticky Sidebar */}
        <aside
          className={`fixed inset-y-0 left-0 z-40 flex h-screen w-[264px] shrink-0 flex-col bg-[#0F2744] text-slate-200 transition-transform lg:sticky lg:top-0 lg:translate-x-0 ${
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

          <nav className="no-scrollbar flex-1 space-y-4 overflow-y-auto px-3 py-4">
            {ADMIN_NAV_GROUPS.map((group) => (
              <div key={group.title} className="space-y-1">
                <p className="px-3 pb-1 text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400/80">
                  {group.title}
                </p>
                {group.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.end}
                      onClick={() => setSidebarOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-3 rounded-[6px] px-3 py-2 text-[14px] font-semibold transition ${
                          isActive
                            ? 'bg-[#C8962E] font-bold text-slate-950 shadow-sm'
                            : 'text-slate-200/90 hover:bg-white/10 hover:text-white'
                        }`
                      }
                    >
                      <Icon className="h-[18px] w-[18px] shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </NavLink>
                  );
                })}
              </div>
            ))}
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
                className="inline-flex items-center gap-1.5 rounded-[10px] border border-slate-200 px-3 py-1.5 text-xs font-semibold text-[#0F2744] transition hover:bg-slate-50"
              >
                Live Site <ExternalLink className="h-3.5 w-3.5" />
              </Link>

              {/* Profile Avatar Dropdown */}
              <div className="relative" ref={profileMenuRef}>
                <button
                  type="button"
                  onClick={() => setProfileMenuOpen((prev) => !prev)}
                  className="inline-flex items-center gap-2 rounded-[10px] border border-slate-200 bg-white px-2 py-1 text-left transition hover:border-[#1B4978]/40 hover:bg-slate-50"
                >
                  {user?.photo ? (
                    <img
                      src={user.photo}
                      alt={user?.name || 'Admin'}
                      className="h-7 w-7 rounded-[10px] object-cover"
                    />
                  ) : (
                    <span className="flex h-7 w-7 items-center justify-center rounded-[10px] bg-gradient-to-br from-[#0F2744] to-[#1B4978] text-[11px] font-bold text-white">
                      {initials}
                    </span>
                  )}
                  <span className="hidden max-w-[120px] truncate text-xs font-semibold text-[#0F2744] sm:inline">
                    {user?.name || 'Admin'}
                  </span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 text-slate-400 transition ${
                      profileMenuOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {profileMenuOpen && (
                  <div className="absolute right-0 mt-2 w-56 overflow-hidden rounded-[10px] border border-slate-200 bg-white shadow-[0_14px_34px_rgba(15,39,68,0.16)]">
                    <div className="border-b border-slate-100 bg-[#F8FAFC] px-4 py-3">
                      <p className="truncate text-xs font-bold text-[#0F2744]">
                        {user?.name || 'Admin'}
                      </p>
                      <p className="truncate text-[11px] text-slate-500">
                        {user?.email || user?.role}
                      </p>
                    </div>

                    <div className="p-1.5">
                      <Link
                        to="/admin/profile"
                        onClick={() => setProfileMenuOpen(false)}
                        className="flex w-full items-center gap-2.5 rounded-[10px] px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-[#EDF3FA] hover:text-[#0F2744]"
                      >
                        <User className="h-4 w-4 text-[#1B4978]" />
                        Profile
                      </Link>
                      <button
                        type="button"
                        onClick={() => {
                          setProfileMenuOpen(false);
                          handleLogout();
                        }}
                        className="flex w-full items-center gap-2.5 rounded-[10px] px-3 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-50"
                      >
                        <LogOut className="h-4 w-4" />
                        Logout
                      </button>
                    </div>
                  </div>
                )}
              </div>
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
