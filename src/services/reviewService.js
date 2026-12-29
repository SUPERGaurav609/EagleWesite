import { readMockStore, writeMockStore, mockSuccess } from './apiClient';
import { MOCK_REVIEWS } from '../data/mockData';

const STORE_KEY = 'reviews';

export const reviewService = {
  async getApprovedReviews() {
    const list = readMockStore(STORE_KEY, MOCK_REVIEWS);
    return mockSuccess(list.filter((r) => r.status === 'approved'));
  },

  async getAllReviews() {
    return mockSuccess(readMockStore(STORE_KEY, MOCK_REVIEWS));
  },

  async submitReview(payload) {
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
  },

  async updateReviewStatus(id, status) {
    const list = readMockStore(STORE_KEY, MOCK_REVIEWS);
    const next = list.map((r) => (r.id === id ? { ...r, status } : r));
    writeMockStore(STORE_KEY, next);
    return mockSuccess(next.find((r) => r.id === id));
  },

  async deleteReview(id) {
    const list = readMockStore(STORE_KEY, MOCK_REVIEWS).filter((r) => r.id !== id);
    writeMockStore(STORE_KEY, list);
    return mockSuccess({ id });
  },
};
