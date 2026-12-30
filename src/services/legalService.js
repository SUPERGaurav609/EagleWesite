import { apiClient } from './apiClient';

export const legalService = {
  async getLegalPages() {
    return apiClient.get('/legal');
  },
  async getLegalPage(slug) {
    return apiClient.get(`/legal/${encodeURIComponent(slug)}`);
  },
  async saveLegalPage(slug, payload) {
    return apiClient.put(`/legal/${encodeURIComponent(slug)}`, payload);
  },
};
