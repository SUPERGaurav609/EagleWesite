import { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, X, AlertCircle, CheckCircle2, HelpCircle } from 'lucide-react';
import { faqService } from '../../services/faqService';
import Pagination from '../../components/admin/Pagination';

const PAGE_SIZE = 10;

const INITIAL_FAQ = { id: '', question: '', answer: '', order: 1, isActive: true };

export default function AdminFaqsPage() {
  const [faqs, setFaqs] = useState([]);
  const [page, setPage] = useState(1);
  const [form, setForm] = useState(INITIAL_FAQ);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });
  const [modalError, setModalError] = useState('');

  const load = () => {
    setLoading(true);
    faqService
      .getFaqs()
      .then((r) => setFaqs(r?.data || []))
      .catch((err) => setFeedback({ type: 'error', text: err?.message || 'Unable to load FAQs.' }))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    if (!isModalOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') closeModal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isModalOpen]);

  const openAddModal = () => {
    setForm({ ...INITIAL_FAQ, order: faqs.length + 1 });
    setModalError('');
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setModalError('');
    setForm(INITIAL_FAQ);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.question.trim() || !form.answer.trim()) {
      setModalError('Both question and answer are required.');
      return;
    }
    setSaving(true);
    setModalError('');
    setFeedback({ type: '', text: '' });
    try {
      const payload = {
        question: form.question.trim(),
        answer: form.answer.trim(),
        order: Number(form.order) || 0,
        isActive: Boolean(form.isActive),
      };
      if (form.id) payload.id = form.id;
      await faqService.saveFaq(payload);
      setFeedback({
        type: 'success',
        text: form.id ? 'FAQ updated successfully.' : 'FAQ added successfully.',
      });
      closeModal();
      load();
    } catch (err) {
      setModalError(err?.message || 'Failed to save FAQ.');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (faq) => {
    setForm({
      id: faq.id,
      question: faq.question || faq.q || '',
      answer: faq.answer || faq.a || '',
      order: faq.order || 0,
      isActive: faq.isActive !== false,
    });
    setModalError('');
    setIsModalOpen(true);
  };

  const handleToggleActive = async (faq) => {
    await faqService.saveFaq({ id: faq.id, isActive: !faq.isActive });
    load();
  };

  const handleDelete = async (id) => {
    await faqService.deleteFaq(id);
    setFeedback({ type: 'success', text: 'FAQ deleted.' });
    if (form.id === id) closeModal();
    load();
  };

  return (
    <div
      className="space-y-6"
      style={{ fontFamily: "'Roboto Variable', 'Roboto', system-ui, sans-serif" }}
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-[#0F2744]">
            Frequently Asked Questions
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Manage FAQs shown on the Homepage — active FAQs sync automatically.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 rounded-[10px] bg-gradient-to-r from-[#0F2744] to-[#1B4978] px-5 py-2.5 text-xs font-bold text-white shadow-[0_6px_16px_rgba(15,39,68,0.22)] transition hover:brightness-110"
        >
          <Plus className="h-4 w-4" />
          Add FAQ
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

      {/* Add / Edit FAQ Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 !m-0 flex items-center justify-center bg-[#0F2744]/60 p-4 backdrop-blur-[2px]"
          onClick={closeModal}
        >
          <div
            className="no-scrollbar relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-[10px] border border-slate-200/80 border-t-4 border-t-[#0F2744] bg-white shadow-[0_24px_60px_rgba(15,39,68,0.3)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <h3 className="text-lg font-extrabold text-[#0F2744]">
                {form.id ? 'Edit FAQ' : 'Add New FAQ'}
              </h3>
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

              <div>
                <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                  Question *
                </label>
                <input
                  type="text"
                  placeholder="Enter FAQ question..."
                  value={form.question}
                  onChange={(e) => setForm((p) => ({ ...p, question: e.target.value }))}
                  className="input-field !rounded-[10px]"
                  required
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                  Answer *
                </label>
                <textarea
                  rows={4}
                  placeholder="Write clear answer..."
                  value={form.answer}
                  onChange={(e) => setForm((p) => ({ ...p, answer: e.target.value }))}
                  className="input-field !rounded-[10px] resize-none"
                  required
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="w-32">
                  <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                    Order
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={form.order}
                    onChange={(e) => setForm((p) => ({ ...p, order: Number(e.target.value) }))}
                    className="input-field !rounded-[10px]"
                  />
                </div>
                <label className="mt-5 inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={Boolean(form.isActive)}
                    onChange={(e) => setForm((p) => ({ ...p, isActive: e.target.checked }))}
                    className="h-4 w-4 rounded border-slate-300"
                  />
                  Active on Website
                </label>
              </div>

              <div className="flex items-center justify-end gap-2.5 border-t border-slate-200 pt-4">
                <button
                  type="button"
                  onClick={closeModal}
                  className="rounded-[10px] border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-[10px] bg-gradient-to-r from-[#0F2744] to-[#1B4978] px-5 py-2.5 text-xs font-bold text-white shadow-[0_6px_16px_rgba(15,39,68,0.22)] transition hover:brightness-110 disabled:opacity-60"
                >
                  <Plus className="h-4 w-4" />
                  {saving ? 'Saving...' : form.id ? 'Update FAQ' : 'Add FAQ'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* FAQs List */}
      {loading ? (
        <p className="text-sm text-slate-500">Loading FAQs...</p>
      ) : faqs.length === 0 ? (
        <div className="rounded-[10px] border border-slate-200 bg-white p-12 text-center shadow-[0_6px_22px_rgba(15,39,68,0.06)]">
          <HelpCircle className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-3 text-sm font-semibold text-slate-600">
            No FAQs added yet. Click <strong>Add FAQ</strong> to create your first one!
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {faqs
            .slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
            .map((faq) => (
            <div
              key={faq.id}
              className="flex flex-col justify-between gap-4 rounded-[10px] border border-slate-200/80 bg-white p-5 shadow-[0_4px_16px_rgba(15,39,68,0.06)] sm:flex-row sm:items-start"
            >
              <div className="min-w-0 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded bg-[#0F2744] px-2 py-0.5 text-[10px] font-bold text-[#C8962E]">
                    #{faq.order || 0}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleToggleActive(faq)}
                    className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                      faq.isActive !== false
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-500 text-white'
                    }`}
                  >
                    {faq.isActive !== false ? 'Active' : 'Hidden'}
                  </button>
                  <h3 className="text-sm font-bold text-[#0F2744]">{faq.question || faq.q}</h3>
                </div>
                <p className="text-xs leading-relaxed text-slate-600">{faq.answer || faq.a}</p>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleEdit(faq)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-[10px] border border-slate-200 bg-slate-50 text-[#0F2744] hover:bg-[#EDF3FA]"
                  title="Edit FAQ"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(faq.id)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-[10px] text-rose-600 hover:bg-rose-50"
                  title="Delete FAQ"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
          <Pagination
            currentPage={page}
            totalItems={faqs.length}
            pageSize={PAGE_SIZE}
            onPageChange={setPage}
          />
        </div>
      )}
    </div>
  );
}
