import { apiClient } from './apiClient';

export const faqService = {
  async getFaqs(activeOnly = false) {
    const query = activeOnly ? '?active=true' : '';
    return apiClient.get(`/faqs${query}`);
  },

  async saveFaq(faq) {
    if (faq?.id) {
      const { id, ...payload } = faq;
      return apiClient.put(`/faqs/${id}`, payload);
    }
    return apiClient.post('/faqs', faq);
  },

  async deleteFaq(id) {
    return apiClient.delete(`/faqs/${id}`);
  },
};
