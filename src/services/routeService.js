import { apiClient, USE_MOCKS, readMockStore, writeMockStore, mockSuccess } from './apiClient';
import { MOCK_ROUTES, MOCK_POPULAR_CITIES } from '../data/mockData';

const ROUTES_KEY = 'routes';
const CITIES_KEY = 'destinations';

export const routeService = {
  async getRoutes() {
    if (USE_MOCKS) {
      return mockSuccess(readMockStore(ROUTES_KEY, MOCK_ROUTES));
    }
    return apiClient.get('/routes');
  },

  async saveRoute(route) {
    if (USE_MOCKS) {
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
    }
    return route.id ? apiClient.put(`/routes/${route.id}`, route) : apiClient.post('/routes', route);
  },

  async deleteRoute(id) {
    if (USE_MOCKS) {
      const list = readMockStore(ROUTES_KEY, MOCK_ROUTES).filter((r) => r.id !== id);
      writeMockStore(ROUTES_KEY, list);
      return mockSuccess({ id });
    }
    return apiClient.delete(`/routes/${id}`);
  },

  async getDestinations() {
    if (USE_MOCKS) {
      return mockSuccess(readMockStore(CITIES_KEY, MOCK_POPULAR_CITIES));
    }
    return apiClient.get('/destinations');
  },

  async saveDestination(dest) {
    if (USE_MOCKS) {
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
    }
    return dest.id ? apiClient.put(`/destinations/${dest.id}`, dest) : apiClient.post('/destinations', dest);
  },

  async deleteDestination(id) {
    if (USE_MOCKS) {
      const list = readMockStore(CITIES_KEY, MOCK_POPULAR_CITIES).filter((d) => d.id !== id);
      writeMockStore(CITIES_KEY, list);
      return mockSuccess({ id });
    }
    return apiClient.delete(`/destinations/${id}`);
  },
};
