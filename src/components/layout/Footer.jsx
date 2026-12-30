import { Link } from 'react-router-dom';
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  ChevronRight,
  Facebook,
  Twitter,
  Instagram,
  Youtube,
  MessageCircle,
  ShieldCheck,
  ArrowUpRight,
} from 'lucide-react';
import BrandLogo from '../common/BrandLogo';
import { useSiteSettings } from '../../context/SiteSettingsContext';

export default function Footer() {
  const { siteSettings } = useSiteSettings();
  const year = new Date().getFullYear();

  const telHref = `tel:${(siteSettings.phone || '+919876543210').replace(/\s+/g, '')}`;
  const waDigits = (siteSettings.whatsappNumber || '919876543210').replace(/\D/g, '');
  const waHref = `https://wa.me/${waDigits}?text=${encodeURIComponent(
    `Hi ${siteSettings.brandName}, I would like to book a cab / enquire about a tour package.`
  )}`;

  return (
    <footer className="w-full border-t border-white/10 bg-gradient-to-b from-[#0D213B] to-[#081322] text-slate-300">
      <div className="mx-auto max-w-[1400px] px-4 pb-8 pt-12 sm:px-6 lg:px-8">
        {/* Top Brand & Quick Action Strip */}
        <div className="mb-10 flex flex-col items-center justify-between gap-5 rounded-[10px] border border-white/10 bg-white/[0.04] px-6 py-5 text-center sm:flex-row sm:items-center sm:text-left">
          <BrandLogo variant="light" to="/" width={52} />

          <div className="flex flex-wrap items-center justify-center gap-3 sm:justify-end">
            <a
              href={telHref}
              className="inline-flex items-center gap-2 rounded-[10px] border border-white/15 bg-white/[0.06] px-4 py-2.5 text-xs font-semibold text-white transition hover:border-[#C8962E]/70 hover:bg-white/10"
            >
              <Phone className="h-3.5 w-3.5 text-[#C8962E]" />
              <span>{siteSettings.phone}</span>
            </a>
            <Link
              to="/packages"
              className="inline-flex items-center gap-1.5 rounded-[10px] bg-[#C8962E] px-4 py-2.5 text-xs font-bold text-slate-950 transition hover:brightness-95"
            >
              <span>Book Tour Package</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Main 4-Column Grid */}
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Column 1: About & Socials */}
          <div className="space-y-4 text-center md:text-left lg:col-span-4">
            <div>
              <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">
                About {siteSettings.brandName}
              </h3>
              <span className="mx-auto mt-2 block h-0.5 w-8 rounded-full bg-[#C8962E] md:mx-0" />
            </div>
            <p className="mx-auto max-w-sm text-sm leading-relaxed text-slate-400 md:mx-0">
              {siteSettings.tagline}. Sanitized, GPS-tracked outstation cabs, punctual airport
              transfers, and curated tour packages across 250+ Indian cities.
            </p>
            <div className="inline-flex items-center gap-2 rounded-[10px] border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-slate-300">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#C8962E]" />
              <span>Verified Chauffeurs • GST Billing • 24x7 Support</span>
            </div>
            <div className="flex items-center justify-center gap-2.5 pt-1 md:justify-start">
              {[
                { icon: Facebook, label: 'Facebook' },
                { icon: Twitter, label: 'Twitter' },
                { icon: Instagram, label: 'Instagram' },
                { icon: Youtube, label: 'YouTube' },
              ].map((soc) => {
                const Icon = soc.icon;
                return (
                  <a
                    key={soc.label}
                    href="#top"
                    aria-label={soc.label}
                    onClick={(e) => e.preventDefault()}
                    className="flex h-9 w-9 items-center justify-center rounded-[10px] border border-white/10 bg-white/[0.06] text-slate-300 transition hover:border-[#C8962E] hover:bg-[#C8962E] hover:text-slate-950"
                  >
                    <Icon className="h-4 w-4" />
                  </a>
                );
              })}
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div className="text-center md:text-left lg:col-span-2">
            <div>
              <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">
                Quick Links
              </h3>
              <span className="mx-auto mt-2 block h-0.5 w-8 rounded-full bg-[#C8962E] md:mx-0" />
            </div>
            <ul className="mt-5 space-y-2.5 text-sm">
              {[
                { label: 'Home', to: '/' },
                { label: 'About Us', to: '/about' },
                { label: 'Fleet & Pricing', to: '/fleet' },
                { label: 'Tour Packages', to: '/packages' },
                { label: 'Popular Routes', to: '/routes' },
                { label: 'Gallery', to: '/gallery' },
                { label: 'Drive With Us', to: '/drive-with-us' },
                { label: 'Track Booking', to: '/booking-status' },
                { label: 'Contact Us', to: '/contact' },
              ].map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="group inline-flex items-center gap-2 text-slate-400 transition hover:text-white"
                  >
                    <ChevronRight className="h-3.5 w-3.5 text-[#C8962E] transition group-hover:translate-x-0.5" />
                    <span>{link.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Contact Information */}
          <div className="text-center md:text-left lg:col-span-3">
            <div>
              <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">
                Contact Desk
              </h3>
              <span className="mx-auto mt-2 block h-0.5 w-8 rounded-full bg-[#C8962E] md:mx-0" />
            </div>
            <ul className="mt-5 space-y-3.5 text-sm text-slate-400">
              <li className="flex flex-col items-center gap-2 md:flex-row md:items-start md:gap-3">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] border border-white/10 bg-white/[0.06] text-[#C8962E]">
                  <MapPin className="h-4 w-4" />
                </span>
                <span className="leading-relaxed">{siteSettings.address}</span>
              </li>
              <li className="flex flex-col items-center gap-2 md:flex-row md:items-center md:gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] border border-white/10 bg-white/[0.06] text-[#C8962E]">
                  <Phone className="h-4 w-4" />
                </span>
                <a href={telHref} className="font-medium text-slate-300 transition hover:text-white">
                  {siteSettings.phone}
                </a>
              </li>
              <li className="flex flex-col items-center gap-2 md:flex-row md:items-center md:gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] border border-white/10 bg-white/[0.06] text-[#C8962E]">
                  <Mail className="h-4 w-4" />
                </span>
                <a
                  href={`mailto:${siteSettings.email}`}
                  className="break-all font-medium text-slate-300 transition hover:text-white"
                >
                  {siteSettings.email}
                </a>
              </li>
              <li className="flex flex-col items-center gap-2 md:flex-row md:items-center md:gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] border border-white/10 bg-white/[0.06] text-[#C8962E]">
                  <Clock className="h-4 w-4" />
                </span>
                <span>{siteSettings.officeHours || '24x7 Available'}</span>
              </li>
            </ul>
          </div>

          {/* Column 4: Instant WhatsApp Support */}
          <div className="lg:col-span-3">
            <div className="rounded-[10px] border border-white/10 bg-white/[0.04] p-5 text-center md:text-left">
              <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">
                Instant Booking Support
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-400">
                Need a quick cab quote or tour package help? Chat with our 24×7 dispatch desk on WhatsApp.
              </p>

              <div className="mt-4">
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-[10px] border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500 hover:text-slate-950"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Instant WhatsApp Support</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-center text-xs text-slate-400 sm:flex-row sm:text-left">
          <p>
            © {year} <span className="font-semibold text-white">{siteSettings.brandName}</span>. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link to="/terms" className="transition hover:text-white">
              Terms &amp; Conditions
            </Link>
            <span className="text-slate-600">•</span>
            <Link to="/privacy" className="transition hover:text-white">
              Privacy Policy
            </Link>
            <span className="text-slate-600">•</span>
            <Link to="/admin/login" className="font-semibold text-[#C8962E] hover:underline">
              Admin Portal
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
