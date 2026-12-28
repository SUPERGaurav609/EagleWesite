/**
 * Pluggable Notification Payload Builders (WhatsApp + Email)
 * Ready to dispatch through backend Meta Cloud API / Twilio / Nodemailer / SendGrid.
 */

export function buildBookingWhatsAppPayload(booking, siteSettings) {
  const brand = siteSettings?.brandName || 'EAGLE CABS';
  const message = [
    `Hello ${brand} Dispatch,`,
    `New Cab Booking Request (${booking.bookingRef || 'Draft'}):`,
    `• Service: ${booking.serviceType?.toUpperCase()}`,
    `• Pickup: ${booking.pickupLocation}`,
    booking.dropLocation ? `• Drop: ${booking.dropLocation}` : null,
    `• Date & Time: ${booking.pickupDate} at ${booking.pickupTime}`,
    `• Vehicle: ${booking.vehicleCategory} (${booking.passengers} Pax)`,
    `• Customer: ${booking.customerName} (${booking.customerMobile})`,
    `• Est. Fare: ₹${booking.payableAmount || booking.estimatedFare}`,
  ]
    .filter(Boolean)
    .join('\n');

  const whatsappDigits = (siteSettings?.whatsappNumber || '919876543210').replace(/\D/g, '');
  return {
    channel: 'WhatsApp',
    recipient: booking.customerMobile,
    template: 'BOOKING_CONFIRMATION',
    text: message,
    waLink: `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(message)}`,
  };
}

export function buildBookingEmailPayload(booking, siteSettings) {
  const brand = siteSettings?.brandName || 'EAGLE CABS';
  return {
    channel: 'Email',
    to: booking.customerEmail,
    replyTo: siteSettings?.email || 'bookings@eaglecabs.in',
    subject: `[${brand}] Booking Confirmation — ${booking.bookingRef}`,
    template: 'BOOKING_RECEIPT_HTML',
    variables: {
      brandName: brand,
      bookingRef: booking.bookingRef,
      customerName: booking.customerName,
      serviceType: booking.serviceType,
      pickupLocation: booking.pickupLocation,
      dropLocation: booking.dropLocation || 'As per itinerary',
      pickupDate: booking.pickupDate,
      pickupTime: booking.pickupTime,
      vehicleCategory: booking.vehicleCategory,
      payableAmount: booking.payableAmount || booking.estimatedFare,
      supportPhone: siteSettings?.phone || '+91 98765 43210',
    },
  };
}

export function buildEnquiryEmailPayload(enquiry, siteSettings) {
  const brand = siteSettings?.brandName || 'EAGLE CABS';
  return {
    channel: 'Email',
    to: siteSettings?.email || 'bookings@eaglecabs.in',
    subject: `[${brand}] New ${enquiry.type?.toUpperCase()} Enquiry from ${enquiry.name}`,
    template: 'ADMIN_ENQUIRY_ALERT',
    variables: enquiry,
  };
}
