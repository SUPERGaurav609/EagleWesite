import { apiClient } from './apiClient';

export const enquiryService = {
  async createEnquiry(payload) {
    return apiClient.post('/enquiries', payload);
  },

  async getEnquiries(type = '') {
    const query = type && type !== 'all' ? `?type=${encodeURIComponent(type)}` : '';
    return apiClient.get(`/enquiries${query}`);
  },

  async updateEnquiryStatus(id, status) {
    return apiClient.patch(`/enquiries/${id}/status`, { status });
  },

  async deleteEnquiry(id) {
    return apiClient.delete(`/enquiries/${id}`);
  },
};
