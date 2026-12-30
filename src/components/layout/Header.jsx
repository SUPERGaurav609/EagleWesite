import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Phone, Menu, X, Compass } from 'lucide-react';
import BrandLogo from '../common/BrandLogo';
import { useSiteSettings } from '../../context/SiteSettingsContext';

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'About Us', to: '/about' },
  { label: 'Fleet', to: '/fleet' },
  { label: 'Drive With Us', to: '/drive-with-us' },
  { label: 'Gallery', to: '/gallery' },
  { label: 'Track Booking', to: '/booking-status' },
  { label: 'Contact Us', to: '/contact' },
];

export default function Header() {
  const { siteSettings } = useSiteSettings();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const telHref = `tel:${(siteSettings.phone || '+919876543210').replace(/\s+/g, '')}`;

  const logoBlue = siteSettings.primaryColor || '#0F2744';

  return (
    <header className="sticky top-0 z-40 border-b border-slate-100 bg-white shadow-[0_2px_12px_rgba(15,23,42,0.04)]">
      {/* Main clean single-row navbar */}
      <div className="mx-auto flex w-full max-w-[1400px] items-center justify-between gap-4 px-4 py-2 sm:px-6 lg:px-8">
        <BrandLogo variant="dark" to="/" />

        <nav className="hidden items-center gap-6 lg:flex" aria-label="Primary Navigation">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `text-[15px] transition-colors ${
                  isActive
                    ? 'font-extrabold text-[#0F2744]'
                    : 'font-semibold text-slate-700 hover:text-[#0F2744]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-5 md:flex">
          <button
            type="button"
            onClick={() => navigate('/packages')}
            style={{ backgroundColor: logoBlue }}
            className="inline-flex items-center justify-center rounded-md px-5 py-2.5 text-sm font-semibold text-white shadow-[0_4px_12px_rgba(15,39,68,0.22)] transition hover:opacity-95 active:scale-[0.99]"
          >
            Book Tour Package
          </button>

          <a
            href={telHref}
            className="group inline-flex items-center gap-3 text-sm font-bold text-slate-900 transition hover:text-[#0F2744]"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#EDF2F8] text-[#0F2744] transition group-hover:bg-[#0F2744] group-hover:text-white">
              <Phone className="h-4 w-4 fill-current" />
            </span>
            <span className="tracking-tight">{siteSettings.phone}</span>
          </a>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex items-center justify-center rounded-xl border border-slate-200 p-2 text-slate-700 lg:hidden"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile slide-over side drawer */}
      <div
        className={`fixed inset-0 z-50 lg:hidden ${
          mobileOpen ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
        aria-hidden={!mobileOpen}
      >
        {/* Backdrop */}
        <div
          onClick={() => setMobileOpen(false)}
          className={`fixed inset-0 bg-[#0F2744]/55 backdrop-blur-[2px] transition-opacity duration-300 ${
            mobileOpen ? 'opacity-100' : 'opacity-0'
          }`}
        />

        {/* Side Drawer Panel */}
        <aside
          className={`fixed inset-y-0 left-0 flex h-full w-[82%] max-w-[320px] flex-col bg-white shadow-2xl transition-transform duration-300 ease-out ${
            mobileOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          {/* Drawer Header */}
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <BrandLogo variant="dark" to="/" />
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-700 transition hover:bg-slate-100"
              aria-label="Close Menu"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Scrollable Links */}
          <div className="flex flex-1 flex-col gap-1.5 overflow-y-auto px-4 py-4">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-xl px-4 py-3 text-sm font-semibold transition ${
                    isActive
                      ? 'bg-[#EDF2F8] font-bold text-[#0F2744]'
                      : 'text-slate-700 hover:bg-slate-50 hover:text-[#0F2744]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <Link
              to="/routes"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 hover:text-[#0F2744]"
            >
              Popular Routes
            </Link>
          </div>

          {/* Pinned Bottom Actions */}
          <div className="flex flex-col gap-2.5 border-t border-slate-100 bg-slate-50/70 p-4">
            <Link
              to="/packages"
              onClick={() => setMobileOpen(false)}
              style={{ backgroundColor: logoBlue }}
              className="inline-flex w-full items-center justify-center gap-2 rounded-md px-5 py-3 text-sm font-semibold text-white shadow-sm"
            >
              <Compass className="h-4 w-4" />
              Book Tour Package
            </Link>
            <a
              href={telHref}
              className="inline-flex w-full items-center justify-center gap-2.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-900"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#EDF2F8] text-[#0F2744]">
                <Phone className="h-3.5 w-3.5 fill-current" />
              </span>
              {siteSettings.phone}
            </a>
          </div>
        </aside>
      </div>
    </header>
  );
}
