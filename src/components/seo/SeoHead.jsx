import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useSiteSettings } from '../../context/SiteSettingsContext';
import { trackAnalyticsEvent } from '../../utils/seoUtils';

function upsertMetaTag(selector, attrName, attrValue, content) {
  if (!content) return;
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

/**
 * Route-level SEO metadata & JSON-LD injector (pure JS, no external helmet dependency needed).
 *
 * @param {{ title?: string, description?: string, canonical?: string, robots?: string, ogTitle?: string, ogDescription?: string, ogImage?: string, twitterCard?: string, jsonLd?: Object | Object[] }} props
 */
export default function SeoHead({
  title,
  description,
  canonical,
  robots = 'index, follow',
  ogTitle,
  ogDescription,
  ogImage,
  twitterCard = 'summary_large_image',
  jsonLd,
}) {
  const { pathname } = useLocation();
  const { siteSettings } = useSiteSettings();
  const siteUrl = import.meta.env.VITE_SITE_URL || 'https://eaglecabs.in';

  useEffect(() => {
    const resolvedTitle = title
      ? `${title}`
      : `${siteSettings.brandName} — ${siteSettings.tagline}`;
    document.title = resolvedTitle;

    const resolvedDesc =
      description ||
      `${siteSettings.brandName} (${siteSettings.tagline}) — Outstation cabs, airport transfers, tempo travellers & curated India tour packages.`;
    const resolvedCanonical = canonical || `${siteUrl.replace(/\/$/, '')}${pathname}`;

    upsertMetaTag('meta[name="description"]', 'name', 'description', resolvedDesc);
    upsertMetaTag('meta[name="robots"]', 'name', 'robots', robots);
    upsertMetaTag('meta[property="og:title"]', 'property', 'og:title', ogTitle || resolvedTitle);
    upsertMetaTag('meta[property="og:description"]', 'property', 'og:description', ogDescription || resolvedDesc);
    upsertMetaTag('meta[property="og:type"]', 'property', 'og:type', 'website');
    upsertMetaTag('meta[property="og:url"]', 'property', 'og:url', resolvedCanonical);
    if (ogImage || siteSettings.heroBannerUrl) {
      upsertMetaTag('meta[property="og:image"]', 'property', 'og:image', ogImage || siteSettings.heroBannerUrl);
    }
    upsertMetaTag('meta[name="twitter:card"]', 'name', 'twitter:card', twitterCard);
    upsertMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', ogTitle || resolvedTitle);
    upsertMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', ogDescription || resolvedDesc);

    let linkCanonical = document.head.querySelector('link[rel="canonical"]');
    if (!linkCanonical) {
      linkCanonical = document.createElement('link');
      linkCanonical.rel = 'canonical';
      document.head.appendChild(linkCanonical);
    }
    linkCanonical.href = resolvedCanonical;

    const existingScripts = document.head.querySelectorAll('script[data-ec-jsonld="true"]');
    existingScripts.forEach((s) => s.remove());

    if (jsonLd) {
      const schemas = Array.isArray(jsonLd) ? jsonLd : [jsonLd];
      schemas.forEach((schemaObj) => {
        const script = document.createElement('script');
        script.type = 'application/ld+json';
        script.dataset.ecJsonld = 'true';
        script.textContent = JSON.stringify(schemaObj);
        document.head.appendChild(script);
      });
    }

    trackAnalyticsEvent('page_view', { page_path: pathname, page_title: resolvedTitle });
  }, [title, description, canonical, robots, ogTitle, ogDescription, ogImage, twitterCard, jsonLd, pathname, siteSettings, siteUrl]);

  return null;
}
