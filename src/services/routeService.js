import { readMockStore, writeMockStore, mockSuccess } from './apiClient';
import { MOCK_ROUTES, MOCK_POPULAR_CITIES } from '../data/mockData';

const ROUTES_KEY = 'routes';
const CITIES_KEY = 'destinations';

export const routeService = {
  async getRoutes() {
    return mockSuccess(readMockStore(ROUTES_KEY, MOCK_ROUTES));
  },

  async saveRoute(route) {
    const list = readMockStore(ROUTES_KEY, MOCK_ROUTES);
    if (route.id) {
      const next = list.map((r) => (r.id === route.id ? { ...r, ...route } : r));
      writeMockStore(ROUTES_KEY, next);
      return mockSuccess(route);
    }
    const created = {
      ...route,
      id: `rte-${Date.now()}`,
      slug: route.slug || `${route.origin}-to-${route.destination}-cab`.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    };
    list.unshift(created);
    writeMockStore(ROUTES_KEY, list);
    return mockSuccess(created);
  },

  async deleteRoute(id) {
    const list = readMockStore(ROUTES_KEY, MOCK_ROUTES).filter((r) => r.id !== id);
    writeMockStore(ROUTES_KEY, list);
    return mockSuccess({ id });
  },

  async getDestinations() {
    let list = readMockStore(CITIES_KEY, MOCK_POPULAR_CITIES);
    try {
      if (!localStorage.getItem('ec_mock_destinations_v2')) {
        const existingIds = new Set(list.map((c) => c.id));
        const missing = MOCK_POPULAR_CITIES.filter((c) => !existingIds.has(c.id));
        if (missing.length > 0) {
          list = [...list, ...missing];
          writeMockStore(CITIES_KEY, list);
        }
        localStorage.setItem('ec_mock_destinations_v2', '1');
      }
    } catch {
      // Ignore storage errors
    }
    return mockSuccess(list);
  },

  async saveDestination(dest) {
    const list = readMockStore(CITIES_KEY, MOCK_POPULAR_CITIES);
    if (dest.id) {
      const next = list.map((d) => (d.id === dest.id ? { ...d, ...dest } : d));
      writeMockStore(CITIES_KEY, next);
      return mockSuccess(dest);
    }
    const created = { ...dest, id: `city-${Date.now()}` };
    list.unshift(created);
    writeMockStore(CITIES_KEY, list);
    return mockSuccess(created);
  },

  async deleteDestination(id) {
    const list = readMockStore(CITIES_KEY, MOCK_POPULAR_CITIES).filter((d) => d.id !== id);
    writeMockStore(CITIES_KEY, list);
    return mockSuccess({ id });
  },
};
