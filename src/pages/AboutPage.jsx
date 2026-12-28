import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Clock, Award, HeartHandshake } from 'lucide-react';
import SeoHead from '../components/seo/SeoHead';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { seoService } from '../services/seoService';

export default function AboutPage() {
  const { siteSettings } = useSiteSettings();
  const [seoMeta, setSeoMeta] = useState(null);

  useEffect(() => {
    seoService.getSeoMetaByRoute('/about').then((r) => setSeoMeta(r?.data || null));
  }, []);

  const pillars = [
    {
      icon: ShieldCheck,
      title: 'Safety First Protocol',
      desc: 'Every chauffeur undergoes police verification, commercial license validation, and real-time GPS trip monitoring.',
    },
    {
      icon: Clock,
      title: '99.4% On-Time Guarantee',
      desc: 'Automated dispatch reminders ensure your cab arrives 15 minutes ahead of airport and station departures.',
    },
    {
      icon: Award,
      title: 'Transparent Billing',
      desc: 'Clear per-km tariffs, GST-ready tax invoices, and zero surprise surcharges at trip completion.',
    },
    {
      icon: HeartHandshake,
      title: '24x7 Human Support',
      desc: 'Dedicated trip coordinators on call and WhatsApp day and night across 250+ Indian cities.',
    },
  ];

  return (
    <>
      <SeoHead title={seoMeta?.title} description={seoMeta?.description} canonical={seoMeta?.canonical} />
      <section className="bg-[#0F2744] py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#C8962E]">
            Our Story & Mission
          </span>
          <h1 className="mt-2 font-display text-3xl font-extrabold sm:text-4xl">
            About {siteSettings.brandName}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
            {siteSettings.tagline} — we connect families, solo travellers, and corporate teams with India’s finest
            chauffeur-driven fleet and curated road trip experiences.
          </p>
        </div>
      </section>

      <section className="py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {pillars.map((p) => {
              const Icon = p.icon;
              return (
                <div key={p.title} className="card-surface p-6">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0F2744] text-[#C8962E]">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h2 className="mt-4 font-display text-lg font-bold text-[#0F2744]">{p.title}</h2>
                  <p className="mt-2 text-sm text-slate-600">{p.desc}</p>
                </div>
              );
            })}
          </div>

          <div className="mt-12 rounded-3xl bg-white p-8 shadow-card sm:p-10">
            <h2 className="font-display text-2xl font-extrabold text-[#0F2744]">
              Ready to Travel With Confidence?
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-600">
              Explore our vehicles or book an instant outstation cab, airport pickup, or curated holiday package.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/fleet" className="btn-primary">Explore Fleet</Link>
              <Link to="/packages" className="btn-gold font-bold">View Tour Packages</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
