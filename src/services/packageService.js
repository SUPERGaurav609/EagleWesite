import { apiClient } from './apiClient';

export const packageService = {
  async getPackages(trendingOnly = false) {
    const query = trendingOnly ? '?trending=true&active=true' : '';
    return apiClient.get(`/packages${query}`);
  },

  async getPackageBySlug(slug) {
    return apiClient.get(`/packages/${slug}`);
  },

  async savePackage(pkg) {
    if (pkg?.id) {
      const { id, ...payload } = pkg;
      return apiClient.put(`/packages/${id}`, payload);
    }
    return apiClient.post('/packages', pkg);
  },

  async deletePackage(id) {
    return apiClient.delete(`/packages/${id}`);
  },
};
