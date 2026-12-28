import { apiClient, USE_MOCKS, readMockStore, writeMockStore, mockSuccess } from './apiClient';
import { MOCK_BOOKINGS } from '../data/mockData';

const STORE_KEY = 'bookings';

function generateBookingRef() {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `EC-${new Date().getFullYear()}-${num}`;
}

export const bookingService = {
  async estimateFare(payload) {
    if (USE_MOCKS) {
      const categoryBase = {
        SEDAN: { base: 1400, perKm: 11 },
        MPV: { base: 1900, perKm: 15 },
        SUV: { base: 2400, perKm: 19 },
        VAN: { base: 3800, perKm: 24 },
        'MINI BUS': { base: 6200, perKm: 34 },
        'LUXURY CAR': { base: 7200, perKm: 55 },
        PREMIUM: { base: 3600, perKm: 28 },
      };
      const tier = categoryBase[payload.vehicleCategory] || categoryBase.SEDAN;
      let baseFare = tier.base;
      let distanceCharge = 0;
      let driverAllowance = 0;

      if (payload.serviceType === 'outstation') {
        const estimatedKm = payload.tripSubType === 'round_trip' ? 500 : 250;
        distanceCharge = estimatedKm * tier.perKm;
        driverAllowance = payload.tripSubType === 'round_trip' ? 700 : 350;
        baseFare = 0;
      } else if (payload.serviceType === 'airport') {
        baseFare = Math.round(tier.base * 0.85);
      } else if (payload.serviceType === 'packages') {
        baseFare = Number(payload.packageBasePrice || 18999);
      } else {
        // local / local_taxi
        const hrs = payload.localPackageHours === '12 Hrs / 120 Km' ? 1.45 : payload.localPackageHours === '4 Hrs / 40 Km' ? 0.65 : 1;
        baseFare = Math.round(tier.base * hrs);
      }

      const subtotal = baseFare + distanceCharge + driverAllowance;
      const gst = Math.round(subtotal * 0.05);
      const total = subtotal + gst;

      return mockSuccess({
        baseFare,
        distanceCharge,
        driverAllowance,
        gst,
        estimatedFare: total,
        currency: 'INR',
      });
    }
    return apiClient.post('/bookings/estimate', payload);
  },

  async createBooking(payload) {
    if (USE_MOCKS) {
      const bookings = readMockStore(STORE_KEY, MOCK_BOOKINGS);
      const created = {
        ...payload,
        id: `bk-${Date.now()}`,
        bookingRef: generateBookingRef(),
        status: 'pending',
        paymentStatus: payload.paymentStatus || 'unpaid',
        createdAt: new Date().toISOString(),
      };
      bookings.unshift(created);
      writeMockStore(STORE_KEY, bookings);
      return mockSuccess(created, 'Booking created successfully');
    }
    return apiClient.post('/bookings', payload);
  },

  async getBookings(filters = {}) {
    if (USE_MOCKS) {
      let list = readMockStore(STORE_KEY, MOCK_BOOKINGS);
      if (filters.status) {
        list = list.filter((b) => b.status === filters.status);
      }
      if (filters.bookingRef) {
        const q = filters.bookingRef.trim().toLowerCase();
        list = list.filter((b) => b.bookingRef.toLowerCase().includes(q) || b.customerMobile.includes(q));
      }
      return mockSuccess(list);
    }
    return apiClient.get('/bookings', { params: filters });
  },

  async getBookingByRef(bookingRef) {
    if (USE_MOCKS) {
      const list = readMockStore(STORE_KEY, MOCK_BOOKINGS);
      const found = list.find((b) => b.bookingRef.toLowerCase() === bookingRef.toLowerCase());
      if (!found) {
        return Promise.reject({ success: false, status: 404, message: `Booking ${bookingRef} not found.` });
      }
      return mockSuccess(found);
    }
    return apiClient.get(`/bookings/ref/${encodeURIComponent(bookingRef)}`);
  },

  async updateBookingStatus(id, updates) {
    if (USE_MOCKS) {
      const list = readMockStore(STORE_KEY, MOCK_BOOKINGS);
      const updatedList = list.map((item) => (item.id === id ? { ...item, ...updates } : item));
      writeMockStore(STORE_KEY, updatedList);
      return mockSuccess(updatedList.find((item) => item.id === id), 'Booking updated');
    }
    return apiClient.patch(`/bookings/${id}`, updates);
  },
};
