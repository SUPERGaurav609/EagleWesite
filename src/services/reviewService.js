import { apiClient, USE_MOCKS, readMockStore, writeMockStore, mockSuccess } from './apiClient';
import { MOCK_REVIEWS } from '../data/mockData';

const STORE_KEY = 'reviews';

export const reviewService = {
  async getApprovedReviews() {
    if (USE_MOCKS) {
      const list = readMockStore(STORE_KEY, MOCK_REVIEWS);
      return mockSuccess(list.filter((r) => r.status === 'approved'));
    }
    return apiClient.get('/reviews', { params: { status: 'approved' } });
  },

  async getAllReviews() {
    if (USE_MOCKS) {
      return mockSuccess(readMockStore(STORE_KEY, MOCK_REVIEWS));
    }
    return apiClient.get('/reviews');
  },

  async submitReview(payload) {
    if (USE_MOCKS) {
      const list = readMockStore(STORE_KEY, MOCK_REVIEWS);
      const created = {
        ...payload,
        id: `rev-${Date.now()}`,
        status: 'pending',
        createdAt: new Date().toISOString().slice(0, 10),
      };
      list.unshift(created);
      writeMockStore(STORE_KEY, list);
      return mockSuccess(created, 'Thank you! Your review has been submitted for moderation.');
    }
    return apiClient.post('/reviews', payload);
  },

  async updateReviewStatus(id, status) {
    if (USE_MOCKS) {
      const list = readMockStore(STORE_KEY, MOCK_REVIEWS);
      const next = list.map((r) => (r.id === id ? { ...r, status } : r));
      writeMockStore(STORE_KEY, next);
      return mockSuccess(next.find((r) => r.id === id));
    }
    return apiClient.patch(`/reviews/${id}`, { status });
  },

  async deleteReview(id) {
    if (USE_MOCKS) {
      const list = readMockStore(STORE_KEY, MOCK_REVIEWS).filter((r) => r.id !== id);
      writeMockStore(STORE_KEY, list);
      return mockSuccess({ id });
    }
    return apiClient.delete(`/reviews/${id}`);
  },
};
