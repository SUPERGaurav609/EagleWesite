import { apiClient } from './apiClient';

export const driverService = {
  async submitApplication(payload) {
    return apiClient.post('/drivers', payload);
  },

  async getApplications(status = '') {
    const query = status && status !== 'all' ? `?status=${encodeURIComponent(status)}` : '';
    return apiClient.get(`/drivers${query}`);
  },

  async updateApplicationStatus(id, status) {
    return apiClient.patch(`/drivers/${id}/status`, { status });
  },

  async deleteApplication(id) {
    return apiClient.delete(`/drivers/${id}`);
  },
};
