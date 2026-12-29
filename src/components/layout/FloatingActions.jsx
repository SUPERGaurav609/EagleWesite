import { useState, useEffect } from 'react';
import { Phone, MessageCircle, ChevronUp } from 'lucide-react';
import { useSiteSettings } from '../../context/SiteSettingsContext';

export default function FloatingActions() {
  const { siteSettings } = useSiteSettings();
  const [showScrollTop, setShowScrollTop] = useState(false);

  const phoneHref = `tel:${(siteSettings.phone || '+919876543210').replace(/\s+/g, '')}`;
  const waDigits = (siteSettings.whatsappNumber || '919876543210').replace(/\D/g, '');
  const waHref = `https://wa.me/${waDigits}?text=${encodeURIComponent(
    `Hi ${siteSettings.brandName}, I would like to book a cab / enquire about a tour package.`
  )}`;

  useEffect(() => {
    const onScroll = () => {
      setShowScrollTop(window.scrollY > 280);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      {/* Left-bottom WhatsApp & Call circular buttons */}
      <div className="fixed bottom-5 left-5 z-40 flex flex-col gap-3">
        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat on WhatsApp"
          className="flex h-11 w-11 items-center justify-center rounded-full bg-[#22C55E] text-white shadow-[0_6px_18px_rgba(34,197,94,0.35)] transition hover:scale-105 hover:bg-[#16A34A]"
        >
          <MessageCircle className="h-5 w-5" />
        </a>
        <a
          href={phoneHref}
          aria-label="Call Now"
          style={{ backgroundColor: siteSettings.primaryColor || '#0F2744' }}
          className="flex h-11 w-11 items-center justify-center rounded-full text-white shadow-[0_6px_18px_rgba(15,39,68,0.35)] transition hover:scale-105 hover:opacity-95"
        >
          <Phone className="h-5 w-5" />
        </a>
      </div>

      {/* Right-bottom Scroll to Top button */}
      {showScrollTop && (
        <button
          type="button"
          onClick={scrollToTop}
          aria-label="Scroll to top"
          className="fixed bottom-5 right-5 z-40 flex h-10 w-10 items-center justify-center rounded-lg border border-[#1B4978]/30 bg-white text-[#1B4978] shadow-md transition hover:bg-[#1B4978] hover:text-white"
        >
          <ChevronUp className="h-5 w-5" />
        </button>
      )}
    </>
  );
}
