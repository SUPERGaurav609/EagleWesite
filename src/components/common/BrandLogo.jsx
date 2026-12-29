import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useSiteSettings } from '../../context/SiteSettingsContext';

/**
 * Future-proof BrandLogo driven purely by SiteSettings.
 * Supports light (on dark backgrounds) and dark (on light backgrounds) variants,
 * custom SVG/PNG/JPG URLs, uploaded Data URLs, optional side brand text for square emblems,
 * and graceful text/emblem fallback.
 *
 * @param {{ variant?: 'light' | 'dark', to?: string, width?: number, className?: string, showTaglineFallback?: boolean }} props
 */
export default function BrandLogo({
  variant = 'dark',
  to = '/',
  width,
  className = '',
  showTaglineFallback = true,
}) {
  const { siteSettings } = useSiteSettings();
  const logoUrl = variant === 'light' ? siteSettings.logoLightUrl : siteSettings.logoDarkUrl;
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [logoUrl]);

  const resolvedWidth = width || Number(siteSettings.logoWidth) || 84;
  const isLight = variant === 'light';
  const showSideText = siteSettings.showBrandTextAlongside ?? resolvedWidth <= 110;
  const isRasterOnDark = isLight && logoUrl && !logoUrl.endsWith('.svg');

  const content =
    logoUrl && !imgError ? (
      <div
        className={`inline-flex items-center gap-3 ${className}`}
        style={{ fontFamily: "'Roboto Variable', 'Roboto', system-ui, sans-serif" }}
      >
        <img
          src={logoUrl}
          alt={siteSettings.logoAlt || siteSettings.brandName}
          style={{ maxWidth: '100%' }}
          className={`h-12 w-auto shrink-0 object-contain select-none sm:h-14 ${
            isRasterOnDark
              ? 'rounded-xl bg-white p-1 shadow-sm'
              : 'rounded-xl'
          }`}
          onError={() => setImgError(true)}
        />
        {showSideText && (
          <div className="leading-none">
            <div
              className={`text-xl font-extrabold tracking-tight sm:text-2xl ${
                isLight ? 'text-white' : 'text-[#0F2744]'
              }`}
            >
              {siteSettings.brandName}
            </div>
            {siteSettings.tagline && (
              <div
                className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.16em]"
                style={{ color: siteSettings.secondaryColor || '#C8962E' }}
              >
                {siteSettings.tagline}
              </div>
            )}
          </div>
        )}
      </div>
    ) : (
      <div
        className={`inline-flex items-center gap-2.5 ${className}`}
        style={{ fontFamily: "'Roboto Variable', 'Roboto', system-ui, sans-serif" }}
      >
        <span
          className="flex h-10 w-10 items-center justify-center rounded-xl text-lg font-extrabold shadow-sm"
          style={{
            backgroundColor: isLight ? siteSettings.secondaryColor : siteSettings.primaryColor,
            color: isLight ? siteSettings.primaryColor : '#FFFFFF',
          }}
        >
          {(siteSettings.brandName || 'EC').slice(0, 2).toUpperCase()}
        </span>
        <div className="leading-none">
          <div
            className={`text-xl font-extrabold tracking-tight sm:text-2xl ${
              isLight ? 'text-white' : 'text-navy-900'
            }`}
          >
            {siteSettings.brandName}
          </div>
          {showTaglineFallback && siteSettings.tagline && (
            <div
              className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.16em]"
              style={{ color: siteSettings.secondaryColor }}
            >
              {siteSettings.tagline}
            </div>
          )}
        </div>
      </div>
    );

  if (!to) return content;
  return (
    <Link to={to} aria-label={siteSettings.logoAlt || siteSettings.brandName} className="inline-flex items-center">
      {content}
    </Link>
  );
}
