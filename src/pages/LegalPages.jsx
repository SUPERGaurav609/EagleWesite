import SeoHead from '../components/seo/SeoHead';
import { useSiteSettings } from '../context/SiteSettingsContext';

export function TermsPage() {
  const { siteSettings } = useSiteSettings();
  return (
    <>
      <SeoHead
        title={`Terms & Conditions | ${siteSettings.brandName}`}
        description={`Booking, cancellation, toll tax, and chauffeur terms for ${siteSettings.brandName}.`}
      />
      <section className="bg-[#0F2744] py-12 text-white">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <h1 className="font-display text-3xl font-extrabold">Terms & Conditions</h1>
        </div>
      </section>
      <section className="py-12">
        <div className="card-surface mx-auto max-w-4xl space-y-5 p-6 text-sm leading-relaxed text-slate-700 sm:p-10">
          <p>
            Welcome to <strong>{siteSettings.brandName}</strong>. By confirming a cab reservation or tour package,
            you agree to the standard operational terms outlined below:
          </p>
          <h2 className="font-display text-lg font-bold text-[#0F2744]">1. Kilometer & Billing Calculation</h2>
          <p>
            Outstation billing is calculated garage-to-garage or point-to-point as specified in your fare quote.
            Minimum daily running averages 250 km/day for outstation round trips unless booked under fixed-route packages.
          </p>
          <h2 className="font-display text-lg font-bold text-[#0F2744]">2. Tolls, State Permits & Parking</h2>
          <p>
            Unless explicitly marked as All-Inclusive, FASTag toll charges, inter-state border entry taxes, and airport/monument parking
            are payable at actual receipts.
          </p>
          <h2 className="font-display text-lg font-bold text-[#0F2744]">3. Cancellation & Rescheduling</h2>
          <p>
            Free cancellation is permitted up to 12 hours prior to scheduled pickup. Cancellations within 12 hours may incur a base dispatch fee.
          </p>
          <h2 className="font-display text-lg font-bold text-[#0F2744]">4. Hill Driving & AC Policy</h2>
          <p>
            For safety and engine performance on steep mountain ascents (e.g. Shimla, Manali, Mussoorie), air-conditioning may be temporarily turned off.
          </p>
        </div>
      </section>
    </>
  );
}

export function PrivacyPage() {
  const { siteSettings } = useSiteSettings();
  return (
    <>
      <SeoHead
        title={`Privacy Policy | ${siteSettings.brandName}`}
        description={`How ${siteSettings.brandName} collects, stores, and protects customer booking and payment information.`}
      />
      <section className="bg-[#0F2744] py-12 text-white">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <h1 className="font-display text-3xl font-extrabold">Privacy Policy</h1>
        </div>
      </section>
      <section className="py-12">
        <div className="card-surface mx-auto max-w-4xl space-y-5 p-6 text-sm leading-relaxed text-slate-700 sm:p-10">
          <p>
            <strong>{siteSettings.brandName}</strong> respects your privacy and handles personal data strictly for trip execution,
            chauffeur coordination, billing, and customer support.
          </p>
          <h2 className="font-display text-lg font-bold text-[#0F2744]">1. Information We Collect</h2>
          <p>
            Name, mobile number, email address, pickup/drop locations, and optional flight numbers needed to assign a verified chauffeur.
          </p>
          <h2 className="font-display text-lg font-bold text-[#0F2744]">2. Payment Security</h2>
          <p>
            Online payments are processed via PCI-DSS compliant gateways (Razorpay / Stripe). We never store full card numbers or CVV codes.
          </p>
          <h2 className="font-display text-lg font-bold text-[#0F2744]">3. Data Requests</h2>
          <p>
            To update or delete your customer record, write to{' '}
            <a href={`mailto:${siteSettings.email}`} className="font-semibold text-[#C8962E] underline">
              {siteSettings.email}
            </a>.
          </p>
        </div>
      </section>
    </>
  );
}
