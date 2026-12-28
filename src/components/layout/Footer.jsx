import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, ShieldCheck, ArrowRight } from 'lucide-react';
import BrandLogo from '../common/BrandLogo';
import { useSiteSettings } from '../../context/SiteSettingsContext';

export default function Footer() {
  const { siteSettings } = useSiteSettings();
  const year = new Date().getFullYear();

  return (
    <footer
      className="border-t border-white/10 text-slate-200"
      style={{ backgroundColor: siteSettings.primaryColor }}
    >
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div className="space-y-4">
            <BrandLogo variant="light" to="/" />
            <p className="text-sm leading-relaxed text-slate-300">
              {siteSettings.brandName} ({siteSettings.tagline}) delivers sanitized AC cabs,
              verified chauffeurs, and transparent intercity fares across India 24x7.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-gold-400">
              <ShieldCheck className="h-4 w-4" />
              Verified Chauffeurs & GPS Fleet
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-display text-base font-bold text-white">Quick Links</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {[
                { label: 'Home', to: '/' },
                { label: 'About Us', to: '/about' },
                { label: 'Fleet & Pricing', to: '/fleet' },
                { label: 'Tour Packages', to: '/packages' },
                { label: 'Popular Routes', to: '/routes' },
                { label: 'Drive With Us', to: '/drive-with-us' },
                { label: 'Gallery', to: '/gallery' },
              ].map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="inline-flex items-center gap-1.5 text-slate-300 transition hover:text-[#C8962E]"
                  >
                    <ArrowRight className="h-3 w-3 opacity-60" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services & Support */}
          <div>
            <h3 className="font-display text-base font-bold text-white">Customer Support</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/booking-status" className="text-slate-300 transition hover:text-[#C8962E]">
                  Check Booking / Payment Status
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-slate-300 transition hover:text-[#C8962E]">
                  Contact Us & Corporate Tie-up
                </Link>
              </li>
              <li>
                <Link to="/terms" className="text-slate-300 transition hover:text-[#C8962E]">
                  Terms & Conditions
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="text-slate-300 transition hover:text-[#C8962E]">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/admin/login" className="text-gold-400 transition hover:underline">
                  Admin Dashboard Login
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="font-display text-base font-bold text-white">Reach Us 24x7</h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-300">
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#C8962E]" />
                <a
                  href={`tel:${(siteSettings.phone || '').replace(/\s+/g, '')}`}
                  className="hover:text-white"
                >
                  {siteSettings.phone}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#C8962E]" />
                <a href={`mailto:${siteSettings.email}`} className="hover:text-white">
                  {siteSettings.email}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C8962E]" />
                <span>{siteSettings.address}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>
            © {year} {siteSettings.brandName}. All rights reserved.
          </p>
          <p>
            <Link to="/terms" className="hover:text-white">Terms</Link>
            <span className="mx-2">•</span>
            <Link to="/privacy" className="hover:text-white">Privacy</Link>
            <span className="mx-2">•</span>
            <span>{siteSettings.tagline}</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
