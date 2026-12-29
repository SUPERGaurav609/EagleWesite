import { readMockStore, writeMockStore, mockSuccess } from './apiClient';
import { MOCK_ENQUIRIES } from '../data/mockData';

const STORE_KEY = 'enquiries';

export const enquiryService = {
  async createEnquiry(payload) {
    const list = readMockStore(STORE_KEY, MOCK_ENQUIRIES);
    const created = {
      ...payload,
      id: `enq-${Date.now()}`,
      status: 'new',
      createdAt: new Date().toISOString(),
    };
    list.unshift(created);
    writeMockStore(STORE_KEY, list);
    return mockSuccess(created, 'Enquiry submitted successfully! Our team will contact you shortly.');
  },

  async getEnquiries(type = '') {
    const list = readMockStore(STORE_KEY, MOCK_ENQUIRIES);
    return mockSuccess(type && type !== 'all' ? list.filter((e) => e.type === type) : list);
  },

  async updateEnquiryStatus(id, status) {
    const list = readMockStore(STORE_KEY, MOCK_ENQUIRIES);
    const next = list.map((e) => (e.id === id ? { ...e, status } : e));
    writeMockStore(STORE_KEY, next);
    return mockSuccess(next.find((e) => e.id === id));
  },
};
