import { readMockStore, writeMockStore, mockSuccess } from './apiClient';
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
    const bookings = readMockStore('bookings', MOCK_BOOKINGS);
    const txns = readMockStore('transactions', MOCK_TRANSACTIONS);
    const enquiries = readMockStore('enquiries', MOCK_ENQUIRIES);
    const fleet = readMockStore('fleet', MOCK_FLEET);
    const packages = readMockStore('packages', MOCK_PACKAGES);
    const totalRevenue = txns
      .filter((t) => t.status === 'captured')
      .reduce((sum, t) => sum + Number(t.amount || 0), 0);
    return mockSuccess({
      totalBookings: bookings.length,
      pendingBookings: bookings.filter((b) => b.status === 'pending').length,
      totalRevenue,
      activeFleet: fleet.filter((f) => f.isActive).length,
      activePackages: packages.filter((p) => p.isActive).length,
      openEnquiries: enquiries.filter((e) => e.status !== 'resolved').length,
      recentBookings: bookings.slice(0, 5),
    });
  },

  async getTransactions() {
    return mockSuccess(readMockStore('transactions', MOCK_TRANSACTIONS));
  },

  async addTransaction(txn) {
    const list = readMockStore('transactions', MOCK_TRANSACTIONS);
    const created = { ...txn, id: `txn-${Date.now()}`, createdAt: new Date().toISOString() };
    list.unshift(created);
    writeMockStore('transactions', list);
    return mockSuccess(created);
  },

  async getBanners() {
    return mockSuccess(readMockStore('banners', MOCK_BANNERS));
  },

  async saveBanner(banner) {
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
  },

  async deleteBanner(id) {
    writeMockStore('banners', readMockStore('banners', MOCK_BANNERS).filter((b) => b.id !== id));
    return mockSuccess({ id });
  },

  async getOffers() {
    return mockSuccess(readMockStore('offers', MOCK_OFFERS));
  },

  async saveOffer(offer) {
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
  },

  async deleteOffer(id) {
    writeMockStore('offers', readMockStore('offers', MOCK_OFFERS).filter((o) => o.id !== id));
    return mockSuccess({ id });
  },

  async getNotificationLogs() {
    return mockSuccess(readMockStore('notification_logs', MOCK_NOTIFICATION_LOGS));
  },

  async appendNotificationLog(log) {
    const list = readMockStore('notification_logs', MOCK_NOTIFICATION_LOGS);
    const created = { ...log, id: `ntf-${Date.now()}`, createdAt: new Date().toISOString() };
    list.unshift(created);
    writeMockStore('notification_logs', list);
    return mockSuccess(created);
  },
};
