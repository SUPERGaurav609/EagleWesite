import { mockSuccess } from './apiClient';
import { adminService } from './adminService';

const DEFAULT_PROVIDER = import.meta.env.VITE_PAYMENT_PROVIDER || 'razorpay';

/**
 * Local Payment Adapter (runs locally until backend payment APIs are connected).
 */
export const paymentAdapter = {
  getConfiguredProvider() {
    return DEFAULT_PROVIDER;
  },

  async createOrder({ bookingId, bookingRef, amount, currency = 'INR', provider = DEFAULT_PROVIDER }) {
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
  },

  async verifyPayment(payload) {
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
    return mockSuccess(
      {
        verified: true,
        paymentId,
        paymentStatus: 'paid',
      },
      'Payment verified (Local)'
    );
  },
};
