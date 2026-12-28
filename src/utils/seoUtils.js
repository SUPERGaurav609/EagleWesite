/**
 * SEO & JSON-LD Schema Builders + Image Alt Audit + GA4 / GSC Analytics Hooks (Strict JS)
 */

const SITE_URL = import.meta.env.VITE_SITE_URL || 'https://eaglecabs.in';
const GA4_ID = import.meta.env.VITE_GA4_MEASUREMENT_ID || '';
const GSC_TOKEN = import.meta.env.VITE_GSC_VERIFICATION || '';

export function buildLocalBusinessJsonLd(siteSettings) {
  return {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: siteSettings.brandName,
    description: `${siteSettings.brandName} — ${siteSettings.tagline}. Outstation cabs, local taxis, airport transfers, and curated India tour packages.`,
    url: SITE_URL,
    telephone: siteSettings.phone,
    email: siteSettings.email,
    address: {
      '@type': 'PostalAddress',
      streetAddress: siteSettings.address,
      addressCountry: 'IN',
    },
    openingHours: 'Mo-Su 00:00-23:59',
    priceRange: '₹₹',
  };
}

export function buildOfferJsonLd(pkg, siteSettings) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Offer',
    name: pkg.title,
    description: pkg.summary,
    priceCurrency: 'INR',
    price: String(pkg.startingPackagePrice || pkg.pricePerPerson),
    availability: 'https://schema.org/InStock',
    seller: {
      '@type': 'Organization',
      name: siteSettings.brandName,
    },
    url: `${SITE_URL}/packages/${pkg.slug}`,
  };
}

export function buildFaqPageJsonLd(faqs) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a,
      },
    })),
  };
}

export function buildBreadcrumbJsonLd(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.url.startsWith('http') ? item.url : `${SITE_URL}${item.url}`,
    })),
  };
}

/**
 * Checks DOM images on current page for missing/empty alt attributes.
 */
export function runImageAltAudit() {
  if (typeof document === 'undefined') return { total: 0, missing: 0, issues: [] };
  const imgs = Array.from(document.querySelectorAll('img'));
  const issues = imgs
    .filter((img) => !img.getAttribute('alt') || !img.getAttribute('alt').trim())
    .map((img) => ({ src: img.getAttribute('src') || 'unknown' }));
  return {
    total: imgs.length,
    missing: issues.length,
    issues,
  };
}

/**
 * Google Analytics 4 (GA4) & Search Console Hook Slots
 */
export function initAnalyticsHooks() {
  if (typeof document === 'undefined') return;
  if (GSC_TOKEN && !document.querySelector('meta[name="google-site-verification"]')) {
    const meta = document.createElement('meta');
    meta.name = 'google-site-verification';
    meta.content = GSC_TOKEN;
    document.head.appendChild(meta);
  }
  if (GA4_ID && !window.__ecGaInitialized) {
    window.__ecGaInitialized = true;
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${GA4_ID}`;
    document.head.appendChild(script);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() {
      window.dataLayer.push(arguments);
    };
    window.gtag('js', new Date());
    window.gtag('config', GA4_ID);
  }
}

export function trackAnalyticsEvent(eventName, params = {}) {
  if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
    window.gtag('event', eventName, params);
  }
}
