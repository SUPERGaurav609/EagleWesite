import { apiClient, USE_MOCKS, readMockStore, writeMockStore, mockSuccess } from './apiClient';
import { MOCK_PACKAGES } from '../data/mockData';

const STORE_KEY = 'packages';

export const packageService = {
  async getPackages(trendingOnly = false) {
    if (USE_MOCKS) {
      const list = readMockStore(STORE_KEY, MOCK_PACKAGES);
      return mockSuccess(trendingOnly ? list.filter((p) => p.isTrending) : list);
    }
    return apiClient.get('/packages', { params: trendingOnly ? { trending: true } : undefined });
  },

  async getPackageBySlug(slug) {
    if (USE_MOCKS) {
      const list = readMockStore(STORE_KEY, MOCK_PACKAGES);
      const found = list.find((p) => p.slug === slug || p.id === slug);
      if (!found) return Promise.reject({ success: false, status: 404, message: 'Package not found' });
      return mockSuccess(found);
    }
    return apiClient.get(`/packages/${slug}`);
  },

  async savePackage(pkg) {
    if (USE_MOCKS) {
      const list = readMockStore(STORE_KEY, MOCK_PACKAGES);
      if (pkg.id) {
        const next = list.map((p) => (p.id === pkg.id ? { ...p, ...pkg } : p));
        writeMockStore(STORE_KEY, next);
        return mockSuccess(pkg);
      }
      const created = {
        ...pkg,
        id: `pkg-${Date.now()}`,
        slug: pkg.slug || pkg.title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        isActive: true,
      };
      list.unshift(created);
      writeMockStore(STORE_KEY, list);
      return mockSuccess(created);
    }
    return pkg.id ? apiClient.put(`/packages/${pkg.id}`, pkg) : apiClient.post('/packages', pkg);
  },

  async deletePackage(id) {
    if (USE_MOCKS) {
      const list = readMockStore(STORE_KEY, MOCK_PACKAGES).filter((p) => p.id !== id);
      writeMockStore(STORE_KEY, list);
      return mockSuccess({ id });
    }
    return apiClient.delete(`/packages/${id}`);
  },
};
