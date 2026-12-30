import { apiClient, mockSuccess } from './apiClient';

const MY_REFS_KEY = 'ec_my_booking_refs';

export function getSavedBookingRefs() {
  try {
    const raw = localStorage.getItem(MY_REFS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveBookingRefLocally(ref) {
  if (!ref) return;
  try {
    const existing = getSavedBookingRefs().filter((r) => r !== ref);
    localStorage.setItem(MY_REFS_KEY, JSON.stringify([ref, ...existing].slice(0, 10)));
  } catch {
    // Ignore storage errors
  }
}

export const bookingService = {
  async estimateFare(payload) {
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
      const hrs =
        payload.localPackageHours === '12 Hrs / 120 Km'
          ? 1.45
          : payload.localPackageHours === '4 Hrs / 40 Km'
            ? 0.65
            : 1;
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
  },

  async createBooking(payload) {
    const res = await apiClient.post('/bookings', payload);
    if (res?.data?.bookingRef) {
      saveBookingRefLocally(res.data.bookingRef);
    }
    return res;
  },

  async getBookings(filters = {}) {
    const params = new URLSearchParams();
    if (filters.status) params.set('status', filters.status);
    if (filters.search) params.set('search', filters.search);
    const query = params.toString() ? `?${params.toString()}` : '';
    return apiClient.get(`/bookings${query}`);
  },

  async getBookingByRef(bookingRef) {
    return apiClient.get(`/bookings/track/${encodeURIComponent(bookingRef.trim().toUpperCase())}`);
  },

  async updateBookingStatus(id, payload) {
    return apiClient.patch(`/bookings/${id}/status`, payload);
  },

  async deleteBooking(id) {
    return apiClient.delete(`/bookings/${id}`);
  },
};
