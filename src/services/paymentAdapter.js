import { apiClient, USE_MOCKS, mockSuccess } from './apiClient';
import { adminService } from './adminService';

const DEFAULT_PROVIDER = import.meta.env.VITE_PAYMENT_PROVIDER || 'razorpay';

/**
 * Pluggable Payment Adapter for Razorpay / Stripe / Pay Later.
 * Backend developer implements real order creation and HMAC/webhook signature verification.
 */
export const paymentAdapter = {
  getConfiguredProvider() {
    return DEFAULT_PROVIDER;
  },

  /**
   * Step 1: Create payment order on backend.
   * @param {{ bookingId: string, bookingRef: string, amount: number, currency?: string, provider?: 'razorpay' | 'stripe' }} params
   */
  async createOrder({ bookingId, bookingRef, amount, currency = 'INR', provider = DEFAULT_PROVIDER }) {
    if (USE_MOCKS) {
      const prefix = provider === 'stripe' ? 'cs_test_' : 'order_rzp_';
      return mockSuccess({
        provider,
        orderId: `${prefix}${Date.now()}`,
        amount,
        currency,
        bookingId,
        bookingRef,
        keyId:
          provider === 'stripe'
            ? import.meta.env.VITE_STRIPE_PUBLIC_KEY
            : import.meta.env.VITE_RAZORPAY_KEY_ID,
      });
    }
    // TODO(backend-dev): POST /api/payments/create-order
    return apiClient.post('/payments/create-order', { bookingId, bookingRef, amount, currency, provider });
  },

  /**
   * Step 2: Verify payment signature/intent after checkout completion.
   * @param {{ bookingId: string, bookingRef: string, customerName: string, amount: number, provider: string, orderId: string, paymentId?: string, signature?: string }} payload
   */
  async verifyPayment(payload) {
    if (USE_MOCKS) {
      const paymentId = payload.paymentId || `pay_mock_${Date.now()}`;
      await adminService.addTransaction({
        bookingRef: payload.bookingRef,
        customerName: payload.customerName || 'Guest',
        amount: payload.amount,
        currency: 'INR',
        provider: payload.provider || DEFAULT_PROVIDER,
        providerOrderId: payload.orderId,
        providerPaymentId: paymentId,
        status: 'captured',
      });
      return mockSuccess({
        verified: true,
        paymentId,
        paymentStatus: 'paid',
      }, 'Payment verified (Mock)');
    }
    // TODO(backend-dev): POST /api/payments/verify
    return apiClient.post('/payments/verify', payload);
  },
};
