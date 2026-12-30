import { apiClient, readMockStore, writeMockStore, mockSuccess } from './apiClient';
import { MOCK_VEHICLE_CATEGORIES } from '../data/mockData';

const CAT_KEY = 'vehicle_categories';

export const fleetService = {
  async getFleet(category = '') {
    const query =
      category && category !== 'ALL' ? `?category=${encodeURIComponent(category)}` : '';
    return apiClient.get(`/fleet${query}`);
  },

  async getFleetBySlug(slug) {
    return apiClient.get(`/fleet/${encodeURIComponent(slug)}`);
  },

  async saveVehicle(vehicle) {
    if (vehicle?.id) {
      const { id, ...payload } = vehicle;
      return apiClient.put(`/fleet/${id}`, payload);
    }
    return apiClient.post('/fleet', vehicle);
  },

  async deleteVehicle(id) {
    return apiClient.delete(`/fleet/${id}`);
  },

  async getCategories() {
    return mockSuccess(readMockStore(CAT_KEY, MOCK_VEHICLE_CATEGORIES));
  },

  async saveCategory(category) {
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
  },

  async deleteCategory(id) {
    const list = readMockStore(CAT_KEY, MOCK_VEHICLE_CATEGORIES).filter((c) => c.id !== id);
    writeMockStore(CAT_KEY, list);
    return mockSuccess({ id });
  },
};
