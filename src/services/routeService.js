import { apiClient } from './apiClient';

export const routeService = {
  // ===== ROUTES =====
  async getRoutes(params = {}) {
    const qs = new URLSearchParams();
    if (params.citySlug) qs.set('citySlug', params.citySlug);
    if (params.popular) qs.set('popular', 'true');
    if (params.active) qs.set('active', 'true');
    const query = qs.toString() ? `?${qs.toString()}` : '';
    return apiClient.get(`/routes${query}`);
  },

  async getRouteBySlug(slug) {
    return apiClient.get(`/routes/${encodeURIComponent(slug)}`);
  },

  async saveRoute(route) {
    if (route?.id) {
      const { id, ...payload } = route;
      return apiClient.put(`/routes/${id}`, payload);
    }
    return apiClient.post('/routes', route);
  },

  async deleteRoute(id) {
    return apiClient.delete(`/routes/${id}`);
  },

  // ===== CITIES (Destinations) =====
  async getDestinations(activeOnly = false) {
    const query = activeOnly ? '?active=true' : '';
    return apiClient.get(`/cities${query}`);
  },

  async getCityBySlug(slug) {
    return apiClient.get(`/cities/${encodeURIComponent(slug)}`);
  },

  async saveDestination(city) {
    if (city?.id) {
      const { id, ...payload } = city;
      return apiClient.put(`/cities/${id}`, payload);
    }
    return apiClient.post('/cities', city);
  },

  async deleteDestination(id) {
    return apiClient.delete(`/cities/${id}`);
  },
};
