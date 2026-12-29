import { readMockStore, writeMockStore, mockSuccess } from './apiClient';
import { MOCK_SITE_SETTINGS } from '../data/mockData';

const STORE_KEY = 'site_settings';

export const siteSettingsService = {
  async getSiteSettings() {
    const stored = readMockStore(STORE_KEY, MOCK_SITE_SETTINGS);
    const oldLogoUrls = ['/logo-dark.svg', '/logo-light.svg', '/eagle-cabs-logo.jpg', '/eagle-cabs-logo.jpeg'];
    const oldUnsplashHero =
      'https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?auto=format&fit=crop&w=1800&q=80';
    if (
      oldLogoUrls.includes(stored.logoDarkUrl) ||
      oldLogoUrls.includes(stored.logoLightUrl) ||
      oldLogoUrls.includes(stored.faviconUrl) ||
      Number(stored.logoWidth) === 64 ||
      stored.heroBannerUrl === oldUnsplashHero
    ) {
      const migrated = {
        ...stored,
        logoDarkUrl:
          oldLogoUrls.includes(stored.logoDarkUrl) ? MOCK_SITE_SETTINGS.logoDarkUrl : stored.logoDarkUrl,
        logoLightUrl:
          oldLogoUrls.includes(stored.logoLightUrl) ? MOCK_SITE_SETTINGS.logoLightUrl : stored.logoLightUrl,
        faviconUrl:
          oldLogoUrls.includes(stored.faviconUrl) ? MOCK_SITE_SETTINGS.faviconUrl : stored.faviconUrl,
        logoWidth:
          oldLogoUrls.includes(stored.logoDarkUrl) || Number(stored.logoWidth) === 64
            ? MOCK_SITE_SETTINGS.logoWidth
            : stored.logoWidth,
        showBrandTextAlongside: true,
        heroBannerUrl:
          stored.heroBannerUrl === oldUnsplashHero ? MOCK_SITE_SETTINGS.heroBannerUrl : stored.heroBannerUrl,
        heroBannerAlt:
          stored.heroBannerUrl === oldUnsplashHero ? MOCK_SITE_SETTINGS.heroBannerAlt : stored.heroBannerAlt,
      };
      writeMockStore(STORE_KEY, migrated);
      return mockSuccess(migrated);
    }
    return mockSuccess(stored);
  },

  async updateSiteSettings(payload) {
    const current = readMockStore(STORE_KEY, MOCK_SITE_SETTINGS);
    const updated = { ...current, ...payload };
    writeMockStore(STORE_KEY, updated);
    return mockSuccess(updated, 'Site settings updated (localStorage)');
  },

  async resetSiteSettings() {
    writeMockStore(STORE_KEY, MOCK_SITE_SETTINGS);
    return mockSuccess(MOCK_SITE_SETTINGS, 'Site settings reset to defaults');
  },
};
