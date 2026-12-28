import { apiClient, USE_MOCKS, readMockStore, writeMockStore, mockSuccess } from './apiClient';
import { MOCK_FLEET, MOCK_VEHICLE_CATEGORIES } from '../data/mockData';

const FLEET_KEY = 'fleet';
const CAT_KEY = 'vehicle_categories';

export const fleetService = {
  async getFleet(category = '') {
    if (USE_MOCKS) {
      const list = readMockStore(FLEET_KEY, MOCK_FLEET);
      const filtered = category && category !== 'ALL' ? list.filter((f) => f.category === category) : list;
      return mockSuccess(filtered);
    }
    return apiClient.get('/fleet', { params: category ? { category } : undefined });
  },

  async getFleetBySlug(slug) {
    if (USE_MOCKS) {
      const list = readMockStore(FLEET_KEY, MOCK_FLEET);
      const item = list.find((f) => f.slug === slug || f.id === slug);
      if (!item) return Promise.reject({ success: false, status: 404, message: 'Vehicle not found' });
      return mockSuccess(item);
    }
    return apiClient.get(`/fleet/${slug}`);
  },

  async saveVehicle(vehicle) {
    if (USE_MOCKS) {
      const list = readMockStore(FLEET_KEY, MOCK_FLEET);
      if (vehicle.id) {
        const next = list.map((item) => (item.id === vehicle.id ? { ...item, ...vehicle } : item));
        writeMockStore(FLEET_KEY, next);
        return mockSuccess(vehicle, 'Vehicle updated');
      }
      const created = {
        ...vehicle,
        id: `flt-${Date.now()}`,
        slug: vehicle.slug || vehicle.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        isActive: vehicle.isActive ?? true,
      };
      list.unshift(created);
      writeMockStore(FLEET_KEY, list);
      return mockSuccess(created, 'Vehicle created');
    }
    return vehicle.id ? apiClient.put(`/fleet/${vehicle.id}`, vehicle) : apiClient.post('/fleet', vehicle);
  },

  async deleteVehicle(id) {
    if (USE_MOCKS) {
      const list = readMockStore(FLEET_KEY, MOCK_FLEET).filter((item) => item.id !== id);
      writeMockStore(FLEET_KEY, list);
      return mockSuccess({ id }, 'Vehicle deleted');
    }
    return apiClient.delete(`/fleet/${id}`);
  },

  async getCategories() {
    if (USE_MOCKS) {
      return mockSuccess(readMockStore(CAT_KEY, MOCK_VEHICLE_CATEGORIES));
    }
    return apiClient.get('/vehicle-categories');
  },

  async saveCategory(category) {
    if (USE_MOCKS) {
      const list = readMockStore(CAT_KEY, MOCK_VEHICLE_CATEGORIES);
      if (category.id) {
        const next = list.map((c) => (c.id === category.id ? { ...c, ...category } : c));
        writeMockStore(CAT_KEY, next);
        return mockSuccess(category);
      }
      const created = { ...category, id: `cat-${Date.now()}` };
      list.push(created);
      writeMockStore(CAT_KEY, list);
      return mockSuccess(created);
    }
    return category.id
      ? apiClient.put(`/vehicle-categories/${category.id}`, category)
      : apiClient.post('/vehicle-categories', category);
  },

  async deleteCategory(id) {
    if (USE_MOCKS) {
      const list = readMockStore(CAT_KEY, MOCK_VEHICLE_CATEGORIES).filter((c) => c.id !== id);
      writeMockStore(CAT_KEY, list);
      return mockSuccess({ id });
    }
    return apiClient.delete(`/vehicle-categories/${id}`);
  },
};
