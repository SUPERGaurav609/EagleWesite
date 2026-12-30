import { apiClient } from './apiClient';

export const reviewService = {
  async getApprovedReviews() {
    return apiClient.get('/reviews');
  },

  async getAllReviews() {
    return apiClient.get('/reviews/all');
  },

  async submitReview(payload) {
    return apiClient.post('/reviews', payload);
  },

  async updateReviewStatus(id, status) {
    return apiClient.patch(`/reviews/${id}/status`, { status });
  },

  async deleteReview(id) {
    return apiClient.delete(`/reviews/${id}`);
  },
};
