import { apiClient } from './apiClient';

export const dashboardService = {
  async getDashboardStats() {
    return apiClient.get('/dashboard');
  },
};
