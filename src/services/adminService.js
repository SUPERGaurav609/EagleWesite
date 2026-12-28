import { apiClient, USE_MOCKS, readMockStore, writeMockStore, mockSuccess } from './apiClient';
import {
  MOCK_TRANSACTIONS,
  MOCK_BANNERS,
  MOCK_OFFERS,
  MOCK_NOTIFICATION_LOGS,
  MOCK_BOOKINGS,
  MOCK_ENQUIRIES,
  MOCK_FLEET,
  MOCK_PACKAGES,
} from '../data/mockData';

export const adminService = {
  async getDashboardMetrics() {
    if (USE_MOCKS) {
      const bookings = readMockStore('bookings', MOCK_BOOKINGS);
      const txns = readMockStore('transactions', MOCK_TRANSACTIONS);
      const enquiries = readMockStore('enquiries', MOCK_ENQUIRIES);
      const fleet = readMockStore('fleet', MOCK_FLEET);
      const packages = readMockStore('packages', MOCK_PACKAGES);
      const totalRevenue = txns.filter((t) => t.status === 'captured').reduce((sum, t) => sum + Number(t.amount || 0), 0);
      return mockSuccess({
        totalBookings: bookings.length,
        pendingBookings: bookings.filter((b) => b.status === 'pending').length,
        totalRevenue,
        activeFleet: fleet.filter((f) => f.isActive).length,
        activePackages: packages.filter((p) => p.isActive).length,
        openEnquiries: enquiries.filter((e) => e.status !== 'resolved').length,
        recentBookings: bookings.slice(0, 5),
      });
    }
    return apiClient.get('/admin/dashboard');
  },

  async getTransactions() {
    if (USE_MOCKS) return mockSuccess(readMockStore('transactions', MOCK_TRANSACTIONS));
    return apiClient.get('/admin/transactions');
  },

  async addTransaction(txn) {
    if (USE_MOCKS) {
      const list = readMockStore('transactions', MOCK_TRANSACTIONS);
      const created = { ...txn, id: `txn-${Date.now()}`, createdAt: new Date().toISOString() };
      list.unshift(created);
      writeMockStore('transactions', list);
      return mockSuccess(created);
    }
    return apiClient.post('/admin/transactions', txn);
  },

  async getBanners() {
    if (USE_MOCKS) return mockSuccess(readMockStore('banners', MOCK_BANNERS));
    return apiClient.get('/banners');
  },

  async saveBanner(banner) {
    if (USE_MOCKS) {
      const list = readMockStore('banners', MOCK_BANNERS);
      if (banner.id) {
        const next = list.map((b) => (b.id === banner.id ? { ...b, ...banner } : b));
        writeMockStore('banners', next);
        return mockSuccess(banner);
      }
      const created = { ...banner, id: `ban-${Date.now()}` };
      list.unshift(created);
      writeMockStore('banners', list);
      return mockSuccess(created);
    }
    return banner.id ? apiClient.put(`/banners/${banner.id}`, banner) : apiClient.post('/banners', banner);
  },

  async deleteBanner(id) {
    if (USE_MOCKS) {
      writeMockStore('banners', readMockStore('banners', MOCK_BANNERS).filter((b) => b.id !== id));
      return mockSuccess({ id });
    }
    return apiClient.delete(`/banners/${id}`);
  },

  async getOffers() {
    if (USE_MOCKS) return mockSuccess(readMockStore('offers', MOCK_OFFERS));
    return apiClient.get('/offers');
  },

  async saveOffer(offer) {
    if (USE_MOCKS) {
      const list = readMockStore('offers', MOCK_OFFERS);
      if (offer.id) {
        const next = list.map((o) => (o.id === offer.id ? { ...o, ...offer } : o));
        writeMockStore('offers', next);
        return mockSuccess(offer);
      }
      const created = { ...offer, id: `off-${Date.now()}` };
      list.unshift(created);
      writeMockStore('offers', list);
      return mockSuccess(created);
    }
    return offer.id ? apiClient.put(`/offers/${offer.id}`, offer) : apiClient.post('/offers', offer);
  },

  async deleteOffer(id) {
    if (USE_MOCKS) {
      writeMockStore('offers', readMockStore('offers', MOCK_OFFERS).filter((o) => o.id !== id));
      return mockSuccess({ id });
    }
    return apiClient.delete(`/offers/${id}`);
  },

  async getNotificationLogs() {
    if (USE_MOCKS) return mockSuccess(readMockStore('notification_logs', MOCK_NOTIFICATION_LOGS));
    return apiClient.get('/admin/notifications');
  },

  async appendNotificationLog(log) {
    if (USE_MOCKS) {
      const list = readMockStore('notification_logs', MOCK_NOTIFICATION_LOGS);
      const created = { ...log, id: `ntf-${Date.now()}`, createdAt: new Date().toISOString() };
      list.unshift(created);
      writeMockStore('notification_logs', list);
      return mockSuccess(created);
    }
    return apiClient.post('/admin/notifications', log);
  },
};
