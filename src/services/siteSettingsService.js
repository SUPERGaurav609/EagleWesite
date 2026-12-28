import { apiClient, USE_MOCKS, readMockStore, writeMockStore, mockSuccess } from './apiClient';
import { MOCK_SITE_SETTINGS } from '../data/mockData';

const STORE_KEY = 'site_settings';

export const siteSettingsService = {
  async getSiteSettings() {
    if (USE_MOCKS) {
      const stored = readMockStore(STORE_KEY, MOCK_SITE_SETTINGS);
      // Migrate old SVG placeholder defaults automatically if user hasn't uploaded a custom logo
      if (stored.logoDarkUrl === '/logo-dark.svg' || stored.logoLightUrl === '/logo-light.svg') {
        const migrated = {
          ...stored,
          logoDarkUrl: MOCK_SITE_SETTINGS.logoDarkUrl,
          logoLightUrl: MOCK_SITE_SETTINGS.logoLightUrl,
          faviconUrl: MOCK_SITE_SETTINGS.faviconUrl,
          logoWidth: MOCK_SITE_SETTINGS.logoWidth,
          showBrandTextAlongside: true,
        };
        writeMockStore(STORE_KEY, migrated);
        return mockSuccess(migrated);
      }
      return mockSuccess(stored);
    }
    return apiClient.get('/site-settings');
  },

  async updateSiteSettings(payload) {
    if (USE_MOCKS) {
      const current = readMockStore(STORE_KEY, MOCK_SITE_SETTINGS);
      const updated = { ...current, ...payload };
      writeMockStore(STORE_KEY, updated);
      return mockSuccess(updated, 'Site settings updated (Mock/localStorage)');
    }
    // TODO(backend-dev): Ensure PUT /api/site-settings persists logo URLs / base64 or S3 upload URLs to MongoDB
    return apiClient.put('/site-settings', payload);
  },

  async resetSiteSettings() {
    if (USE_MOCKS) {
      writeMockStore(STORE_KEY, MOCK_SITE_SETTINGS);
      return mockSuccess(MOCK_SITE_SETTINGS, 'Site settings reset to defaults');
    }
    return apiClient.post('/site-settings/reset');
  },
};
