import { readMockStore, writeMockStore, mockSuccess } from './apiClient';
import { MOCK_PACKAGES } from '../data/mockData';

const STORE_KEY = 'packages';

function readPackagesWithMigrations() {
  let list = readMockStore(STORE_KEY, MOCK_PACKAGES);
  const existingIds = new Set(list.map((p) => p.id));
  const missing = MOCK_PACKAGES.filter((p) => !existingIds.has(p.id));
  if (missing.length > 0) {
    list = [...list, ...missing];
    writeMockStore(STORE_KEY, list);
  }
  return list;
}

export const packageService = {
  async getPackages(trendingOnly = false) {
    const list = readPackagesWithMigrations();
    return mockSuccess(trendingOnly ? list.filter((p) => p.isTrending) : list);
  },

  async getPackageBySlug(slug) {
    const list = readPackagesWithMigrations();
    const found = list.find((p) => p.slug === slug || p.id === slug);
    if (!found) return Promise.reject({ success: false, status: 404, message: 'Package not found' });
    return mockSuccess(found);
  },

  async savePackage(pkg) {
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
  },

  async deletePackage(id) {
    const list = readMockStore(STORE_KEY, MOCK_PACKAGES).filter((p) => p.id !== id);
    writeMockStore(STORE_KEY, list);
    return mockSuccess({ id });
  },
};
