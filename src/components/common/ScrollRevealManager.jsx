import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Automatically applies smooth left/right scroll-reveal animations
 * across all public website sections and cards (bidirectional: scroll down & up).
 */
export default function ScrollRevealManager() {
  const { pathname } = useLocation();

  useEffect(() => {
    const main = document.querySelector('main');
    if (!main) return undefined;

    const shouldSkip = (el) => {
      if (!el || el.nodeType !== 1) return true;
      // Skip marquees and their descendants
      if (
        el.closest(
          '.animate-marquee-reviews, .animate-marquee-packages, .animate-marquee-fleet, .animate-marquee-gallery'
        )
      ) {
        return true;
      }
      // Skip sticky elements, modals, and hidden elements
      if (
        el.classList.contains('fixed') ||
        el.classList.contains('sticky') ||
        el.classList.contains('lg:sticky') ||
        el.closest('.fixed') ||
        el.querySelector('.fixed')
      ) {
        return true;
      }
      // Skip tiny/inline elements
      const rect = el.getBoundingClientRect();
      if (rect.height < 40) return true;
      return false;
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('scroll-reveal-visible');
          } else {
            // Remove when fully off-screen so scrolling up/down replays smoothly
            entry.target.classList.remove('scroll-reveal-visible');
          }
        });
      },
      {
        threshold: 0.06,
        rootMargin: '0px 0px -30px 0px',
      }
    );

    const registerElements = () => {
      const sections = Array.from(main.querySelectorAll('section'));
      // Animate cards inside grids (skip first hero section if it contains full-bleed slider)
      sections.forEach((section, sIdx) => {
        if (sIdx === 0 && !section.querySelector('.grid')) return;

        // Animate section headings / top blocks (except hero section)
        if (sIdx > 0) {
          const cards = Array.from(section.querySelectorAll('.grid > *'));
          if (cards.length > 0) {
            cards.forEach((card, idx) => {
              if (card.dataset.revealBound || shouldSkip(card)) return;
              // Never hide sticky sidebars
              if (card.tagName === 'ASIDE') return;
              card.dataset.revealBound = '1';
              card.classList.add(idx % 2 === 0 ? 'scroll-reveal-left' : 'scroll-reveal-right');
              observer.observe(card);
            });
          } else if (!section.dataset.revealBound && !shouldSkip(section)) {
            section.dataset.revealBound = '1';
            section.classList.add(sIdx % 2 === 0 ? 'scroll-reveal-left' : 'scroll-reveal-right');
            observer.observe(section);
          }
        }
      });

      // Also catch standalone .card-surface blocks
      main.querySelectorAll('.card-surface').forEach((el, idx) => {
        if (el.dataset.revealBound || shouldSkip(el)) return;
        el.dataset.revealBound = '1';
        el.classList.add(idx % 2 === 0 ? 'scroll-reveal-left' : 'scroll-reveal-right');
        observer.observe(el);
      });
    };

    const rafId = requestAnimationFrame(registerElements);

    // Watch for dynamically fetched API cards (cities, routes, fleet, packages, FAQs)
    let debounceTimer;
    const mutationObserver = new MutationObserver(() => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(registerElements, 120);
    });
    mutationObserver.observe(main, { childList: true, subtree: true });

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(debounceTimer);
      mutationObserver.disconnect();
      observer.disconnect();
    };
  }, [pathname]);

  return null;
}
