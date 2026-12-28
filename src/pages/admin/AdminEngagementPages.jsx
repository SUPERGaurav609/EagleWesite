import { useState, useEffect } from 'react';
import { Plus, Trash2, CheckCircle2, EyeOff } from 'lucide-react';
import { enquiryService } from '../../services/enquiryService';
import { reviewService } from '../../services/reviewService';
import { adminService } from '../../services/adminService';

export function AdminEnquiriesPage() {
  const [enquiries, setEnquiries] = useState([]);
  const [typeFilter, setTypeFilter] = useState('all');

  const load = () => enquiryService.getEnquiries(typeFilter).then((r) => setEnquiries(r?.data || []));
  useEffect(() => { load(); }, [typeFilter]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-xl font-extrabold text-[#0F2744]">Customer / Driver / Contact Enquiries</h2>
        <div className="flex gap-2">
          {['all', 'customer', 'driver', 'contact'].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTypeFilter(t)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold uppercase ${
                typeFilter === t ? 'bg-[#0F2744] text-white' : 'bg-white text-slate-600 border border-slate-200'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        {enquiries.map((enq) => (
          <div key={enq.id} className="card-surface flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-[#0F2744] px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#C8962E]">
                  {enq.type}
                </span>
                <h3 className="font-display text-sm font-bold text-[#0F2744]">
                  {enq.name} • {enq.mobile}
                </h3>
                {enq.city && <span className="text-xs text-slate-400">({enq.city})</span>}
              </div>
              {enq.vehicleModel && (
                <p className="text-xs font-semibold text-slate-700">
                  Vehicle: {enq.vehicleModel} • DL: {enq.licenseNumber} ({enq.experienceYears} yrs exp)
                </p>
              )}
              <p className="text-xs text-slate-600">{enq.message}</p>
            </div>
            <select
              value={enq.status}
              onChange={(e) => enquiryService.updateEnquiryStatus(enq.id, e.target.value).then(load)}
              className="input-field max-w-[150px] text-xs font-bold uppercase"
            >
              <option value="new">New</option>
              <option value="in_review">In Review</option>
              <option value="resolved">Resolved</option>
            </select>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const load = () => reviewService.getAllReviews().then((r) => setReviews(r?.data || []));
  useEffect(() => { load(); }, []);

  return (
    <div className="space-y-5">
      <h2 className="font-display text-xl font-extrabold text-[#0F2744]">Reviews Moderation</h2>
      <div className="space-y-3">
        {reviews.map((rev) => (
          <div key={rev.id} className="card-surface flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-display text-sm font-bold text-[#0F2744]">{rev.customerName}</h3>
                <span className="text-xs text-amber-600 font-bold">{'★'.repeat(rev.rating)}</span>
                <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                  rev.status === 'approved' ? 'bg-emerald-100 text-emerald-800' : rev.status === 'pending' ? 'bg-amber-100 text-amber-800' : 'bg-slate-200 text-slate-700'
                }`}>
                  {rev.status}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-600">{rev.comment}</p>
            </div>
            <div className="flex shrink-0 gap-2">
              <button
                type="button"
                onClick={() => reviewService.updateReviewStatus(rev.id, 'approved').then(load)}
                className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white"
              >
                <CheckCircle2 className="h-3.5 w-3.5" /> Approve
              </button>
              <button
                type="button"
                onClick={() => reviewService.updateReviewStatus(rev.id, 'hidden').then(load)}
                className="inline-flex items-center gap-1 rounded-lg bg-slate-200 px-3 py-1.5 text-xs font-bold text-slate-800"
              >
                <EyeOff className="h-3.5 w-3.5" /> Hide
              </button>
              <button
                type="button"
                onClick={() => reviewService.deleteReview(rev.id).then(load)}
                className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminBannersPage() {
  const [banners, setBanners] = useState([]);
  const [form, setForm] = useState({
    title: '',
    subtitle: '',
    imageUrl: 'https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?auto=format&fit=crop&w=1400&q=80',
    imageAlt: 'EAGLE CABS promotional banner',
    ctaText: 'Book Now',
    ctaLink: '/packages',
    placement: 'promo',
    isActive: true,
  });

  const load = () => adminService.getBanners().then((r) => setBanners(r?.data || []));
  useEffect(() => { load(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    await adminService.saveBanner(form);
    setForm((p) => ({ ...p, title: '', subtitle: '' }));
    load();
  };

  return (
    <div className="space-y-6">
      <h2 className="font-display text-xl font-extrabold text-[#0F2744]">Promotional Banners</h2>
      <form onSubmit={handleAdd} className="card-surface grid gap-3 p-5 sm:grid-cols-3">
        <input type="text" placeholder="Banner Title *" value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} className="input-field" required />
        <input type="text" placeholder="Subtitle *" value={form.subtitle} onChange={(e) => setForm((p) => ({ ...p, subtitle: e.target.value }))} className="input-field sm:col-span-2" required />
        <input type="text" placeholder="Image URL" value={form.imageUrl} onChange={(e) => setForm((p) => ({ ...p, imageUrl: e.target.value }))} className="input-field" />
        <input type="text" placeholder="CTA Text" value={form.ctaText} onChange={(e) => setForm((p) => ({ ...p, ctaText: e.target.value }))} className="input-field" />
        <button type="submit" className="btn-gold justify-center font-bold"><Plus className="h-4 w-4" /> Add Banner</button>
      </form>
      <div className="grid gap-4 md:grid-cols-2">
        {banners.map((b) => (
          <div key={b.id} className="card-surface flex items-center justify-between gap-4 p-4">
            <div>
              <h3 className="font-display text-sm font-bold text-[#0F2744]">{b.title}</h3>
              <p className="text-xs text-slate-500">{b.subtitle}</p>
            </div>
            <button type="button" onClick={() => adminService.deleteBanner(b.id).then(load)} className="text-rose-600 p-2"><Trash2 className="h-4 w-4" /></button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminOffersPage() {
  const [offers, setOffers] = useState([]);
  const [form, setForm] = useState({
    code: '',
    title: '',
    description: '',
    discountType: 'percentage',
    discountValue: 10,
    minBookingAmount: 2000,
    validUntil: '2027-06-30',
    isActive: true,
  });

  const load = () => adminService.getOffers().then((r) => setOffers(r?.data || []));
  useEffect(() => { load(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    await adminService.saveOffer({ ...form, code: form.code.toUpperCase() });
    setForm((p) => ({ ...p, code: '', title: '', description: '' }));
    load();
  };

  return (
    <div className="space-y-6">
      <h2 className="font-display text-xl font-extrabold text-[#0F2744]">Promo Codes & Offers</h2>
      <form onSubmit={handleAdd} className="card-surface grid gap-3 p-5 sm:grid-cols-4">
        <input type="text" placeholder="Code (e.g. SUMMER15) *" value={form.code} onChange={(e) => setForm((p) => ({ ...p, code: e.target.value.toUpperCase() }))} className="input-field uppercase" required />
        <input type="text" placeholder="Offer Title *" value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} className="input-field" required />
        <select value={form.discountType} onChange={(e) => setForm((p) => ({ ...p, discountType: e.target.value }))} className="input-field">
          <option value="percentage">Percentage (%)</option>
          <option value="flat">Flat (₹)</option>
        </select>
        <input type="number" placeholder="Value" value={form.discountValue} onChange={(e) => setForm((p) => ({ ...p, discountValue: Number(e.target.value) }))} className="input-field" />
        <input type="text" placeholder="Description" value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} className="input-field sm:col-span-3" />
        <button type="submit" className="btn-gold justify-center font-bold"><Plus className="h-4 w-4" /> Add Offer</button>
      </form>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {offers.map((o) => (
          <div key={o.id} className="card-surface flex items-start justify-between p-5">
            <div>
              <span className="rounded-md bg-[#0F2744] px-2.5 py-1 text-xs font-extrabold text-[#C8962E]">{o.code}</span>
              <h3 className="mt-2 font-display text-sm font-bold text-[#0F2744]">{o.title}</h3>
              <p className="mt-1 text-xs text-slate-500">{o.description}</p>
            </div>
            <button type="button" onClick={() => adminService.deleteOffer(o.id).then(load)} className="text-rose-600 p-1"><Trash2 className="h-4 w-4" /></button>
          </div>
        ))}
      </div>
    </div>
  );
}
