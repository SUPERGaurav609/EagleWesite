/**
 * EAGLE CABS — Plain JavaScript JSDoc Type Definitions & Payload Shapes
 * Strict JavaScript only (NO TypeScript). Used for IDE IntelliSense and backend handoff.
 */

/**
 * @typedef {Object} SiteSettingsShape
 * @property {string} brandName - Primary brand name (e.g. "EAGLE CABS")
 * @property {string} tagline - Brand tagline (e.g. "Fast, Safe, Reliable")
 * @property {string} logoLightUrl - SVG/PNG URL or Data URL for dark backgrounds
 * @property {string} logoDarkUrl - SVG/PNG URL or Data URL for light backgrounds
 * @property {string} logoAlt - Alt attribute text for the brand logo
 * @property {string} faviconUrl - Favicon URL or Data URL
 * @property {number} logoWidth - Rendered width in pixels (e.g. 180)
 * @property {string} primaryColor - Hex code (default "#0F2744")
 * @property {string} secondaryColor - Hex code (default "#C8962E")
 * @property {string} phone - Primary booking phone number
 * @property {string} whatsappNumber - WhatsApp number without '+' for wa.me links
 * @property {string} email - Contact email address
 * @property {string} address - Registered office address
 * @property {string} heroHeadline - Hero main heading
 * @property {string} heroSubheadline - Hero supporting copy
 * @property {string} heroBannerUrl - Hero background banner URL
 * @property {string} heroBannerAlt - Hero banner alt text
 */

/**
 * @typedef {'outstation' | 'local_taxi' | 'packages' | 'local' | 'airport'} BookingServiceType
 * @typedef {'one_way' | 'round_trip' | 'hourly' | 'package' | 'airport_pickup' | 'airport_drop'} TripSubType
 * @typedef {'pending' | 'confirmed' | 'assigned' | 'completed' | 'cancelled'} BookingStatus
 * @typedef {'unpaid' | 'partial' | 'paid' | 'refunded' | 'failed'} PaymentStatus
 */

/**
 * @typedef {Object} BookingPayload
 * @property {string} [id]
 * @property {string} [bookingRef] - Human-readable reference e.g. "EC-2026-1042"
 * @property {BookingServiceType} serviceType
 * @property {TripSubType} [tripSubType]
 * @property {string} pickupLocation
 * @property {string} [dropLocation]
 * @property {string} pickupDate - ISO date (YYYY-MM-DD)
 * @property {string} pickupTime - 24h time (HH:mm)
 * @property {string} [returnDate]
 * @property {number} passengers
 * @property {string} vehicleCategory - e.g. "SEDAN", "SUV", "TEMPO TRAVELLER"
 * @property {string} [vehicleId]
 * @property {string} [packageId]
 * @property {string} [flightNumber]
 * @property {string} [localPackageHours] - e.g. "8 Hrs / 80 Km"
 * @property {string} customerName
 * @property {string} customerMobile
 * @property {string} customerEmail
 * @property {string} [additionalRequirements]
 * @property {string} [promoCode]
 * @property {number} estimatedFare
 * @property {number} [discountAmount]
 * @property {number} [payableAmount]
 * @property {BookingStatus} [status]
 * @property {PaymentStatus} [paymentStatus]
 * @property {string} [paymentProvider] - "razorpay" | "stripe" | "pay_later"
 * @property {string} [paymentRef]
 * @property {string} [createdAt]
 */

/**
 * @typedef {'SEDAN' | 'MPV' | 'VAN' | 'MINI BUS' | 'SUV' | 'LUXURY CAR' | 'PREMIUM'} VehicleCategoryName
 */

/**
 * @typedef {Object} FleetItem
 * @property {string} id
 * @property {string} slug
 * @property {string} name
 * @property {VehicleCategoryName} category
 * @property {number} seats
 * @property {number} luggageCapacity
 * @property {string} fuelType - "Diesel" | "Petrol" | "CNG" | "Hybrid" | "Electric"
 * @property {string} transmission - "Manual" | "Automatic"
 * @property {boolean} ac
 * @property {number} ratePerKm
 * @property {number} baseFare
 * @property {number} driverAllowancePerDay
 * @property {number} local8Hr80KmRate
 * @property {string} imageUrl
 * @property {string} imageAlt
 * @property {string[]} features
 * @property {string} description
 * @property {boolean} isFeatured
 * @property {boolean} isActive
 */

/**
 * @typedef {Object} PackageItem
 * @property {string} id
 * @property {string} slug
 * @property {string} title
 * @property {string} destination
 * @property {string} duration - e.g. "4 Days / 3 Nights"
 * @property {number} pricePerPerson
 * @property {number} startingPackagePrice
 * @property {number} [discountPercent]
 * @property {string} imageUrl
 * @property {string} imageAlt
 * @property {string} summary
 * @property {string[]} highlights
 * @property {Array<{day: number, title: string, description: string}>} itinerary
 * @property {string[]} inclusions
 * @property {string[]} exclusions
 * @property {boolean} isTrending
 * @property {boolean} isActive
 */

/**
 * @typedef {Object} RouteItem
 * @property {string} id
 * @property {string} slug
 * @property {string} origin
 * @property {string} destination
 * @property {number} distanceKm
 * @property {string} estimatedDuration
 * @property {number} sedanFare
 * @property {number} suvFare
 * @property {number} tempoFare
 * @property {string} highwayInfo
 * @property {boolean} isPopular
 */

/**
 * @typedef {Object} GalleryItem
 * @property {string} id
 * @property {string} title
 * @property {string} category - "Fleet" | "Tours" | "Events" | "Chauffeurs"
 * @property {string} imageUrl
 * @property {string} imageAlt
 * @property {string} [caption]
 */

/**
 * @typedef {Object} ReviewItem
 * @property {string} id
 * @property {string} customerName
 * @property {string} city
 * @property {number} rating - 1 to 5
 * @property {string} serviceUsed
 * @property {string} comment
 * @property {'approved' | 'pending' | 'hidden'} status
 * @property {string} createdAt
 */

/**
 * @typedef {Object} EnquiryPayload
 * @property {string} [id]
 * @property {'customer' | 'driver' | 'contact'} type
 * @property {string} name
 * @property {string} mobile
 * @property {string} [email]
 * @property {string} [city]
 * @property {string} [subject]
 * @property {string} [vehicleModel]
 * @property {string} [licenseNumber]
 * @property {number} [experienceYears]
 * @property {string} message
 * @property {'new' | 'in_review' | 'resolved'} [status]
 * @property {string} [createdAt]
 */

/**
 * @typedef {Object} OfferItem
 * @property {string} id
 * @property {string} code
 * @property {string} title
 * @property {string} description
 * @property {'percentage' | 'flat'} discountType
 * @property {number} discountValue
 * @property {number} minBookingAmount
 * @property {string} validUntil
 * @property {boolean} isActive
 */

/**
 * @typedef {Object} BannerItem
 * @property {string} id
 * @property {string} title
 * @property {string} subtitle
 * @property {string} imageUrl
 * @property {string} imageAlt
 * @property {string} ctaText
 * @property {string} ctaLink
 * @property {'hero' | 'promo' | 'fleet'} placement
 * @property {boolean} isActive
 */

/**
 * @typedef {Object} TransactionItem
 * @property {string} id
 * @property {string} bookingRef
 * @property {string} customerName
 * @property {number} amount
 * @property {string} currency
 * @property {'razorpay' | 'stripe' | 'cash' | 'upi'} provider
 * @property {string} providerOrderId
 * @property {string} [providerPaymentId]
 * @property {'captured' | 'pending' | 'failed' | 'refunded'} status
 * @property {string} createdAt
 */

/**
 * @typedef {Object} SeoMeta
 * @property {string} routePath - e.g. "/", "/about", "/fleet"
 * @property {string} title
 * @property {string} description
 * @property {string} [canonical]
 * @property {string} [robots] - e.g. "index, follow"
 * @property {string} [ogTitle]
 * @property {string} [ogDescription]
 * @property {string} [ogImage]
 * @property {string} [twitterCard] - "summary_large_image"
 * @property {string[]} [keywords]
 */

export const VEHICLE_CATEGORIES = [
  'SEDAN',
  'MPV',
  'VAN',
  'MINI BUS',
  'SUV',
  'LUXURY CAR',
  'PREMIUM',
];

export const DEFAULT_SITE_SETTINGS = {
  brandName: 'EAGLE CABS',
  tagline: 'Fast, Safe, Reliable',
  logoLightUrl: '/eagle-cabs-logo.jpg',
  logoDarkUrl: '/eagle-cabs-logo.jpg',
  logoAlt: 'EAGLE CABS — Fast, Safe, Reliable',
  faviconUrl: '/eagle-cabs-logo.jpg',
  logoWidth: 64,
  showBrandTextAlongside: true,
  primaryColor: '#0F2744',
  secondaryColor: '#C8962E',
  phone: '+91 98765 43210',
  whatsappNumber: '919876543210',
  email: 'bookings@eaglecabs.in',
  address: '104, Horizon Trade Centre, Connaught Place, New Delhi - 110001',
  officeHours: '24x7 Dispatch & Customer Support',
  heroHeadline: 'Reliable Outstation Cabs, Airport Transfers & Curated Tours',
  heroSubheadline:
    'Travel across India in sanitized, GPS-tracked vehicles with verified chauffeurs, transparent billing, and zero hidden charges.',
  heroBannerUrl:
    'https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?auto=format&fit=crop&w=1800&q=80',
  heroBannerAlt: 'EAGLE CABS chauffeur-driven sedan cruising on scenic highway',
};
