import { useState, useEffect } from 'react';
import { Plus, Trash2, CheckCircle2, EyeOff, Eye, Upload, Pencil, AlertCircle, X } from 'lucide-react';
import { enquiryService } from '../../services/enquiryService';
import { reviewService } from '../../services/reviewService';
import { adminService } from '../../services/adminService';
import Pagination from '../../components/admin/Pagination';

const PAGE_SIZE = 10;

export function AdminEnquiriesPage() {
  const [enquiries, setEnquiries] = useState([]);
  const [typeFilter, setTypeFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [viewEnq, setViewEnq] = useState(null);
  const [page, setPage] = useState(1);

  const load = () => {
    setLoading(true);
    enquiryService
      .getEnquiries(typeFilter)
      .then((r) => setEnquiries(r?.data || []))
      .catch(() => setEnquiries([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    setPage(1);
    load();
  }, [typeFilter]);

  useEffect(() => {
    if (!viewEnq) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setViewEnq(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [viewEnq]);

  return (
    <div
      className="space-y-5"
      style={{ fontFamily: "'Roboto Variable', 'Roboto', system-ui, sans-serif" }}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-[#0F2744]">
            Contact &amp; Enquiries
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            View all Contact, Customer &amp; Driver applications submitted from the website.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {['all', 'contact', 'customer', 'driver'].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTypeFilter(t)}
              className={`rounded-[10px] px-3.5 py-1.5 text-xs font-bold uppercase transition ${
                typeFilter === t
                  ? 'bg-[#0F2744] text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:border-[#1B4978]'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <p className="text-sm text-slate-500">Loading enquiries...</p>
      ) : enquiries.length === 0 ? (
        <div className="rounded-[10px] border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          No enquiries found.
        </div>
      ) : (
        <div className="overflow-hidden rounded-[10px] border border-slate-200/80 border-t-4 border-t-[#0F2744] bg-white shadow-[0_6px_22px_rgba(15,39,68,0.08)]">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="whitespace-nowrap px-4 py-3.5">Type</th>
                  <th className="whitespace-nowrap px-4 py-3.5">Name</th>
                  <th className="whitespace-nowrap px-4 py-3.5">Mobile</th>
                  <th className="whitespace-nowrap px-4 py-3.5">City / Email</th>
                  <th className="px-4 py-3.5">Message</th>
                  <th className="whitespace-nowrap px-4 py-3.5">Status</th>
                  <th className="whitespace-nowrap px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {enquiries
                  .slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
                  .map((enq) => (
                  <tr key={enq.id} className="transition hover:bg-slate-50">
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <span className="rounded-[10px] bg-[#0F2744] px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#C8962E]">
                        {enq.type}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 font-semibold text-[#0F2744]">
                      {enq.name}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 font-medium text-slate-700">
                      {enq.mobile}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-slate-500">
                      {enq.city || enq.email || '-'}
                    </td>
                    <td className="max-w-[260px] px-4 py-3.5 text-slate-600">
                      <p className="line-clamp-1">{enq.message || enq.vehicleModel || '-'}</p>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <select
                        value={enq.status}
                        onChange={(e) => enquiryService.updateEnquiryStatus(enq.id, e.target.value).then(load)}
                        className="h-8 rounded-[8px] border border-slate-200 bg-white px-2.5 text-[11px] font-bold uppercase text-[#0F2744] outline-none focus:border-[#1B4978]"
                      >
                        <option value="new">New</option>
                        <option value="in_review">In Review</option>
                        <option value="resolved">Resolved</option>
                      </select>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setViewEnq(enq)}
                          title="View enquiry details"
                          aria-label="View enquiry details"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-[10px] border border-slate-200 bg-slate-50 text-[#1B4978] transition hover:bg-[#EDF3FA]"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            enquiryService.deleteEnquiry(enq.id).then(load);
                            if (viewEnq?.id === enq.id) setViewEnq(null);
                          }}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-[10px] text-rose-600 transition hover:bg-rose-50"
                          title="Delete enquiry"
                          aria-label="Delete enquiry"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="border-t border-slate-100 p-3">
            <Pagination
              currentPage={page}
              totalItems={enquiries.length}
              pageSize={PAGE_SIZE}
              onPageChange={setPage}
            />
          </div>
        </div>
      )}

      {/* View Enquiry Details Modal */}
      {viewEnq && (
        <div
          className="fixed inset-0 z-50 !m-0 flex items-center justify-center bg-[#0F2744]/65 p-4 backdrop-blur-[2px]"
          onClick={() => setViewEnq(null)}
        >
          <div
            className="no-scrollbar relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-[8px] border border-slate-200/60 bg-white shadow-[0_24px_60px_rgba(15,39,68,0.35)]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Rich Navy Header */}
            <div className="flex items-center justify-between gap-3 bg-gradient-to-r from-[#0F2744] to-[#1B4978] px-6 py-5 text-white">
              <div className="flex min-w-0 items-center gap-3.5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/15 text-sm font-extrabold text-[#C8962E] ring-2 ring-[#C8962E]/50">
                  {(viewEnq.name || 'EN')
                    .split(' ')
                    .map((w) => w[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase()}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="truncate text-base font-extrabold text-white">
                      {viewEnq.name}
                    </h3>
                    <span className="shrink-0 rounded-[4px] bg-[#C8962E] px-2 py-0.5 text-[10px] font-bold uppercase text-slate-950">
                      {viewEnq.type}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-200">{viewEnq.mobile}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setViewEnq(null)}
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-white/10 text-white transition hover:bg-white/20"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <div className="space-y-4 p-6">
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-[8px] border border-slate-200/80 bg-slate-50 px-3.5 py-2.5">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Status
                  </p>
                  <span
                    className={`mt-1 inline-block rounded-[4px] px-2 py-0.5 text-[10px] font-bold uppercase ${
                      viewEnq.status === 'resolved'
                        ? 'bg-emerald-100 text-emerald-800'
                        : viewEnq.status === 'in_review'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-blue-100 text-blue-800'
                    }`}
                  >
                    {(viewEnq.status || 'new').replace('_', ' ')}
                  </span>
                </div>

                <div className="rounded-[8px] border border-slate-200/80 bg-slate-50 px-3.5 py-2.5">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    City
                  </p>
                  <p className="mt-1 truncate font-semibold text-[#0F2744]">
                    {viewEnq.city || '—'}
                  </p>
                </div>

                {viewEnq.email && (
                  <div className="col-span-2 rounded-[8px] border border-slate-200/80 bg-slate-50 px-3.5 py-2.5">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Email Address
                    </p>
                    <p className="mt-1 break-all font-semibold text-[#0F2744]">{viewEnq.email}</p>
                  </div>
                )}

                {viewEnq.vehicleModel && (
                  <div className="col-span-2 rounded-[8px] border border-slate-200/80 bg-slate-50 px-3.5 py-2.5">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Driver / Vehicle Info
                    </p>
                    <p className="mt-1 font-semibold text-[#0F2744]">
                      {viewEnq.vehicleModel}
                      {viewEnq.licenseNumber ? ` • DL: ${viewEnq.licenseNumber}` : ''}
                      {viewEnq.experienceYears ? ` • ${viewEnq.experienceYears} yrs exp` : ''}
                    </p>
                  </div>
                )}

                {viewEnq.createdAt && (
                  <div className="col-span-2 rounded-[8px] border border-slate-200/80 bg-slate-50 px-3.5 py-2.5">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Submitted On
                    </p>
                    <p className="mt-1 font-semibold text-[#0F2744]">
                      {new Date(viewEnq.createdAt).toLocaleString('en-IN')}
                    </p>
                  </div>
                )}
              </div>

              {viewEnq.message && (
                <div className="rounded-[8px] border border-slate-200/80 border-l-4 border-l-[#1B4978] bg-[#F8FAFC] p-4">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#1B4978]">
                    Message
                  </p>
                  <p className="mt-1.5 whitespace-pre-wrap text-xs leading-relaxed text-slate-700">
                    {viewEnq.message}
                  </p>
                </div>
              )}

              {/* Footer */}
              <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
                <a
                  href={`tel:${viewEnq.mobile}`}
                  className="rounded-[10px] border border-[#1B4978]/30 bg-[#EDF3FA] px-4 py-2 text-xs font-bold text-[#0F2744] transition hover:bg-[#1B4978] hover:text-white"
                >
                  Call Customer
                </a>
                <button
                  type="button"
                  onClick={() => setViewEnq(null)}
                  className="rounded-[10px] bg-[#0F2744] px-5 py-2 text-xs font-bold text-white transition hover:bg-[#1B4978]"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function AdminReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    reviewService
      .getAllReviews()
      .then((r) => setReviews(r?.data || []))
      .catch(() => setReviews([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div
      className="space-y-5"
      style={{ fontFamily: "'Roboto Variable', 'Roboto', system-ui, sans-serif" }}
    >
      <div>
        <h2 className="text-2xl font-extrabold tracking-tight text-[#0F2744]">
          Reviews Moderation
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Approve, hide, or delete customer reviews — approved reviews show on the Homepage slider.
        </p>
      </div>

      {loading ? (
        <p className="text-sm text-slate-500">Loading reviews...</p>
      ) : reviews.length === 0 ? (
        <div className="rounded-[10px] border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          No customer reviews submitted yet.
        </div>
      ) : (
        <div className="space-y-3">
          {reviews
            .slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
            .map((rev) => (
            <div
              key={rev.id}
              className="flex flex-col justify-between gap-4 rounded-[10px] border border-slate-200/80 bg-white p-5 shadow-[0_4px_16px_rgba(15,39,68,0.06)] sm:flex-row sm:items-center"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-bold text-[#0F2744]">{rev.customerName}</h3>
                  {rev.city && <span className="text-xs text-slate-400">({rev.city})</span>}
                  <span className="text-xs font-bold text-amber-500">
                    {'★'.repeat(rev.rating || 5)}
                  </span>
                  <span
                    className={`rounded-[10px] px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                      rev.status === 'approved'
                        ? 'bg-emerald-100 text-emerald-800'
                        : rev.status === 'pending'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {rev.status}
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-slate-600">{rev.comment}</p>
              </div>
              <div className="flex shrink-0 gap-2">
                <button
                  type="button"
                  onClick={() => reviewService.updateReviewStatus(rev.id, 'approved').then(load)}
                  className="inline-flex items-center gap-1 rounded-[10px] bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-emerald-700"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                </button>
                <button
                  type="button"
                  onClick={() => reviewService.updateReviewStatus(rev.id, 'hidden').then(load)}
                  className="inline-flex items-center gap-1 rounded-[10px] bg-slate-200 px-3 py-1.5 text-xs font-bold text-slate-800 transition hover:bg-slate-300"
                >
                  <EyeOff className="h-3.5 w-3.5" /> Hide
                </button>
                <button
                  type="button"
                  onClick={() => reviewService.deleteReview(rev.id).then(load)}
                  className="rounded-[10px] p-1.5 text-rose-600 hover:bg-rose-50"
                  title="Delete review"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
          <Pagination
            currentPage={page}
            totalItems={reviews.length}
            pageSize={PAGE_SIZE}
            onPageChange={setPage}
          />
        </div>
      )}
    </div>
  );
}

export function AdminBannersPage() {
  const INITIAL_BANNER = {
    id: '',
    title: '',
    subtitle: '',
    imageUrl: '',
    imageAlt: 'EAGLE CABS banner',
    ctaText: 'Book Now',
    ctaLink: '/packages',
    placement: 'hero',
    order: 1,
    isActive: true,
  };

  const [banners, setBanners] = useState([]);
  const [page, setPage] = useState(1);
  const [form, setForm] = useState(INITIAL_BANNER);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });
  const [modalError, setModalError] = useState('');

  const load = () => {
    setLoading(true);
    adminService
      .getBanners()
      .then((r) => setBanners(r?.data || []))
      .catch((err) => setFeedback({ type: 'error', text: err?.message || 'Unable to load banners.' }))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    if (!isModalOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsModalOpen(false);
        setModalError('');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isModalOpen]);

  const openAddModal = () => {
    setForm(INITIAL_BANNER);
    setModalError('');
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setModalError('');
    setForm(INITIAL_BANNER);
  };

  const handleImageFile = (file) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setModalError('Banner image must be smaller than 5MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((p) => ({ ...p, imageUrl: reader.result }));
        setModalError('');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.imageUrl.trim()) {
      setModalError('Please provide a banner title and upload an image (or URL).');
      return;
    }
    setSaving(true);
    setModalError('');
    setFeedback({ type: '', text: '' });
    try {
      const payload = { ...form };
      if (!payload.id) delete payload.id;
      await adminService.saveBanner(payload);
      setFeedback({
        type: 'success',
        text: form.id ? 'Banner updated successfully.' : 'Banner added to slider successfully.',
      });
      closeModal();
      load();
    } catch (err) {
      setModalError(err?.message || 'Failed to save banner.');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (banner) => {
    setForm({
      id: banner.id,
      title: banner.title || '',
      subtitle: banner.subtitle || '',
      imageUrl: banner.imageUrl || '',
      imageAlt: banner.imageAlt || '',
      ctaText: banner.ctaText || 'Book Now',
      ctaLink: banner.ctaLink || '/packages',
      placement: banner.placement || 'hero',
      order: banner.order || 0,
      isActive: banner.isActive !== false,
    });
    setModalError('');
    setIsModalOpen(true);
  };

  const handleToggleActive = async (banner) => {
    try {
      await adminService.saveBanner({ id: banner.id, isActive: !banner.isActive });
      load();
    } catch (err) {
      setFeedback({ type: 'error', text: err?.message || 'Could not update status.' });
    }
  };

  const handleDelete = async (id) => {
    try {
      await adminService.deleteBanner(id);
      setFeedback({ type: 'success', text: 'Banner deleted.' });
      if (form.id === id) closeModal();
      load();
    } catch (err) {
      setFeedback({ type: 'error', text: err?.message || 'Failed to delete banner.' });
    }
  };

  return (
    <div
      className="space-y-6"
      style={{ fontFamily: "'Roboto Variable', 'Roboto', system-ui, sans-serif" }}
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-[#0F2744]">
            Hero &amp; Promotional Banners
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Upload Base64 images (max 5MB) or paste URLs — active <strong>hero</strong> banners automatically sync to the Homepage slider.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 rounded-[10px] bg-gradient-to-r from-[#0F2744] to-[#1B4978] px-5 py-2.5 text-xs font-bold text-white shadow-[0_6px_16px_rgba(15,39,68,0.22)] transition hover:brightness-110"
        >
          <Plus className="h-4 w-4" />
          Add Banner
        </button>
      </div>

      {feedback.text && (
        <div
          className={`flex items-center gap-2 rounded-[10px] border px-4 py-3 text-xs font-semibold ${
            feedback.type === 'error'
              ? 'border-rose-200 bg-rose-50 text-rose-700'
              : 'border-emerald-200 bg-emerald-50 text-emerald-800'
          }`}
        >
          {feedback.type === 'error' ? (
            <AlertCircle className="h-4 w-4 shrink-0" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 !m-0 flex items-center justify-center bg-[#0F2744]/60 p-4 backdrop-blur-[2px]"
          onClick={closeModal}
        >
          <div
            className="no-scrollbar relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[10px] border border-slate-200/80 border-t-4 border-t-[#0F2744] bg-white shadow-[0_24px_60px_rgba(15,39,68,0.3)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
              <div>
                <h3 className="text-lg font-extrabold tracking-tight text-[#0F2744]">
                  {form.id ? 'Edit Banner' : 'Add New Banner'}
                </h3>
                <p className="text-[11px] text-slate-500">
                  {form.id
                    ? 'Update banner details or replace the image.'
                    : 'Upload a Base64 image or paste an image URL to display on the slider.'}
                </p>
              </div>
              <button
                type="button"
                onClick={closeModal}
                className="inline-flex h-8 w-8 items-center justify-center rounded-[10px] border border-slate-200 text-slate-500 transition hover:bg-slate-100 hover:text-[#0F2744]"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 p-6">
              {modalError && (
                <div className="flex items-center gap-2 rounded-[10px] border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-700">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{modalError}</span>
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                    Banner Title *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Premium Outstation Cabs"
                    value={form.title}
                    onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                    className="input-field !rounded-[10px]"
                    required
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                    Placement
                  </label>
                  <select
                    value={form.placement}
                    onChange={(e) => setForm((p) => ({ ...p, placement: e.target.value }))}
                    className="input-field !rounded-[10px]"
                  >
                    <option value="hero">Hero Slider (HomePage)</option>
                    <option value="promo">Promo Banner</option>
                    <option value="fleet">Fleet Banner</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                    Display Order
                  </label>
                  <input
                    type="number"
                    min={0}
                    placeholder="Order (1, 2, 3...)"
                    value={form.order}
                    onChange={(e) => setForm((p) => ({ ...p, order: Number(e.target.value) }))}
                    className="input-field !rounded-[10px]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                    Subtitle / Description
                  </label>
                  <input
                    type="text"
                    placeholder="Short description for this banner"
                    value={form.subtitle}
                    onChange={(e) => setForm((p) => ({ ...p, subtitle: e.target.value }))}
                    className="input-field !rounded-[10px]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                    Image Alt Text
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. EAGLE CABS Hero Banner"
                    value={form.imageAlt}
                    onChange={(e) => setForm((p) => ({ ...p, imageAlt: e.target.value }))}
                    className="input-field !rounded-[10px]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                    Banner Image (URL or Upload Base64) *
                  </label>
                  <div className="flex flex-wrap gap-2">
                    <input
                      type="text"
                      placeholder="Paste Image URL or Upload Base64 →"
                      value={form.imageUrl}
                      onChange={(e) => setForm((p) => ({ ...p, imageUrl: e.target.value }))}
                      className="input-field !rounded-[10px] flex-1 min-w-[200px]"
                    />
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-[10px] border border-[#1B4978]/30 bg-[#EDF3FA] px-4 py-2.5 text-xs font-semibold text-[#0F2744] transition hover:bg-[#0F2744] hover:text-white">
                      <Upload className="h-4 w-4" />
                      Upload Image
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        onChange={(e) => handleImageFile(e.target.files?.[0])}
                      />
                    </label>
                  </div>
                </div>

                <label className="sm:col-span-2 inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={Boolean(form.isActive)}
                    onChange={(e) => setForm((p) => ({ ...p, isActive: e.target.checked }))}
                    className="h-4 w-4 rounded border-slate-300"
                  />
                  Active in Slider
                </label>
              </div>

              {form.imageUrl && (
                <div className="overflow-hidden rounded-[10px] border border-slate-200 bg-slate-100 p-2">
                  <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Live Banner Preview
                  </p>
                  <img
                    src={form.imageUrl}
                    alt={form.imageAlt || 'Preview'}
                    className="h-52 w-full rounded-[10px] bg-slate-50 object-contain"
                  />
                </div>
              )}

              <div className="flex items-center justify-end gap-2.5 border-t border-slate-200 pt-4">
                <button
                  type="button"
                  onClick={closeModal}
                  className="rounded-[10px] border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 rounded-[10px] bg-gradient-to-r from-[#0F2744] to-[#1B4978] px-5 py-2.5 text-xs font-bold text-white shadow-[0_6px_16px_rgba(15,39,68,0.22)] transition hover:brightness-110 disabled:opacity-60"
                >
                  <Plus className="h-4 w-4" />
                  {saving ? 'Saving...' : form.id ? 'Update Banner' : 'Add Banner'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Banners List */}
      {loading ? (
        <p className="text-sm text-slate-500">Loading banners...</p>
      ) : banners.length === 0 ? (
        <div className="rounded-[10px] border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          No banners found. Add your first hero banner above!
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {banners
            .slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
            .map((b) => (
            <div
              key={b.id}
              className="overflow-hidden rounded-[10px] border border-slate-200/80 bg-white shadow-[0_6px_22px_rgba(15,39,68,0.08)]"
            >
              <div className="border-b border-slate-100 bg-slate-50 p-3">
                <div className="flex h-48 w-full items-center justify-center overflow-hidden rounded-[10px] bg-white">
                  <img
                    src={b.imageUrl}
                    alt={b.imageAlt || b.title}
                    className="h-full w-full object-contain"
                  />
                </div>
              </div>

              <div className="p-4">
                <div className="mb-2.5 flex items-center justify-between gap-2">
                  <span className="rounded-[10px] bg-[#0F2744] px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#C8962E]">
                    {b.placement} • #{b.order || 0}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleToggleActive(b)}
                    className={`rounded-[10px] px-2.5 py-0.5 text-[10px] font-bold uppercase transition ${
                      b.isActive
                        ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                        : 'bg-slate-600 text-white hover:bg-slate-700'
                    }`}
                  >
                    {b.isActive ? 'Active' : 'Hidden'}
                  </button>
                </div>
                <h3 className="line-clamp-1 text-sm font-bold text-[#0F2744]">{b.title}</h3>
                {b.subtitle && (
                  <p className="mt-1 line-clamp-2 text-xs text-slate-500">{b.subtitle}</p>
                )}

                <div className="mt-4 flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
                  <button
                    type="button"
                    onClick={() => handleEdit(b)}
                    className="inline-flex items-center gap-1 rounded-[10px] border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-[#0F2744] hover:bg-[#EDF3FA]"
                  >
                    <Pencil className="h-3.5 w-3.5" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(b.id)}
                    className="inline-flex items-center gap-1 rounded-[10px] border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      {!loading && (
        <Pagination
          currentPage={page}
          totalItems={banners.length}
          pageSize={PAGE_SIZE}
          onPageChange={setPage}
        />
      )}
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
