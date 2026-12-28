import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Phone, Menu, X, Compass, ShieldCheck } from 'lucide-react';
import BrandLogo from '../common/BrandLogo';
import { useSiteSettings } from '../../context/SiteSettingsContext';

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'About Us', to: '/about' },
  { label: 'Fleet', to: '/fleet' },
  { label: 'Drive With Us', to: '/drive-with-us' },
  { label: 'Gallery', to: '/gallery' },
  { label: 'Contact Us', to: '/contact' },
];

export default function Header() {
  const { siteSettings } = useSiteSettings();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const telHref = `tel:${(siteSettings.phone || '+919876543210').replace(/\s+/g, '')}`;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      {/* Top utility bar */}
      <div
        className="hidden border-b border-white/10 py-1.5 text-xs text-white md:block"
        style={{ backgroundColor: siteSettings.primaryColor }}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5 font-medium text-gold-400">
              <ShieldCheck className="h-3.5 w-3.5" />
              {siteSettings.tagline}
            </span>
            <span className="text-slate-300">|</span>
            <span className="text-slate-200">{siteSettings.officeHours || '24x7 Dispatch & Support'}</span>
          </div>
          <div className="flex items-center gap-5">
            <Link to="/routes" className="text-slate-200 transition hover:text-white">
              Popular Routes
            </Link>
            <Link to="/booking-status" className="text-slate-200 transition hover:text-white">
              Track Booking
            </Link>
            <Link to="/admin/login" className="text-gold-400 transition hover:underline">
              Admin Portal
            </Link>
          </div>
        </div>
      </div>

      {/* Main sticky nav */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <BrandLogo variant="dark" to="/" />

        <nav className="hidden items-center gap-6 lg:flex" aria-label="Primary Navigation">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `text-sm font-semibold transition-colors ${
                  isActive
                    ? 'text-[#C8962E]'
                    : 'text-slate-700 hover:text-[#0F2744]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <a
            href={telHref}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-semibold text-slate-800 transition hover:border-[#C8962E] hover:bg-white"
          >
            <Phone className="h-4 w-4 text-[#C8962E]" />
            <span>{siteSettings.phone}</span>
          </a>
          <button
            type="button"
            onClick={() => navigate('/packages')}
            className="btn-gold py-2.5 text-sm font-bold shadow-sm"
          >
            <Compass className="h-4 w-4" />
            Book Tour Package
          </button>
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

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 lg:hidden">
          <div className="flex flex-col gap-2">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-xl px-3.5 py-2.5 text-sm font-semibold ${
                    isActive ? 'bg-navy-50 text-[#0F2744]' : 'text-slate-700 hover:bg-slate-50'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <Link
              to="/routes"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Popular Routes
            </Link>
            <Link
              to="/booking-status"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Track Booking & Payment
            </Link>
            <div className="mt-2 flex flex-col gap-2 border-t border-slate-100 pt-3">
              <a
                href={telHref}
                className="btn-outline w-full justify-center"
              >
                <Phone className="h-4 w-4 text-[#C8962E]" />
                Call {siteSettings.phone}
              </a>
              <Link
                to="/packages"
                onClick={() => setMobileOpen(false)}
                className="btn-gold w-full justify-center font-bold"
              >
                <Compass className="h-4 w-4" />
                Book Tour Package
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
