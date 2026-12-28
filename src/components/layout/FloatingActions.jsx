import { Phone, MessageCircle } from 'lucide-react';
import { useSiteSettings } from '../../context/SiteSettingsContext';

export default function FloatingActions() {
  const { siteSettings } = useSiteSettings();
  const phoneHref = `tel:${(siteSettings.phone || '+919876543210').replace(/\s+/g, '')}`;
  const waDigits = (siteSettings.whatsappNumber || '919876543210').replace(/\D/g, '');
  const waHref = `https://wa.me/${waDigits}?text=${encodeURIComponent(
    `Hi ${siteSettings.brandName}, I would like to book a cab / enquire about a tour package.`
  )}`;

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col gap-3">
      <a
        href={waHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        className="group flex items-center gap-2 rounded-full bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-elevated transition hover:scale-105 hover:bg-emerald-700"
      >
        <MessageCircle className="h-5 w-5" />
        <span className="hidden sm:inline">WhatsApp</span>
      </a>
      <a
        href={phoneHref}
        aria-label="Call Now"
        className="flex items-center justify-center gap-2 rounded-full px-4 py-3 text-sm font-semibold text-slate-950 shadow-elevated transition hover:scale-105"
        style={{ backgroundColor: siteSettings.secondaryColor || '#C8962E' }}
      >
        <Phone className="h-5 w-5" />
        <span className="hidden sm:inline">Call Now</span>
      </a>
    </div>
  );
}
