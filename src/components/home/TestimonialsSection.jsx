import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { Star, Send, CheckCircle2, ArrowRight, PenSquare, X } from 'lucide-react';
import { reviewService } from '../../services/reviewService';

export default function TestimonialsSection() {
  const [reviews, setReviews] = useState([]);
  const [showFormModal, setShowFormModal] = useState(false);
  const [form, setForm] = useState({
    customerName: '',
    city: '',
    rating: 5,
    serviceUsed: 'Outstation Cab',
    comment: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submittedMsg, setSubmittedMsg] = useState('');

  useEffect(() => {
    reviewService.getApprovedReviews().then((res) => setReviews(res?.data || []));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.customerName.trim() || !form.comment.trim()) return;
    setSubmitting(true);
    try {
      const res = await reviewService.submitReview(form);
      setSubmittedMsg(res?.message || 'Thank you! Your review has been submitted.');
      setForm({
        customerName: '',
        city: '',
        rating: 5,
        serviceUsed: 'Outstation Cab',
        comment: '',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const loopReviews = reviews.length ? [...reviews, ...reviews] : [];

  return (
    <section
      className="w-full bg-white py-16"
      style={{ fontFamily: "'Roboto Variable', 'Roboto', system-ui, sans-serif" }}
    >
      <div className="w-full px-4 sm:px-6 lg:px-10">
        {/* Header Row */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Why People <span className="text-[#1B4978]">Love Us</span>
            </h2>
            <p className="mt-2 text-sm font-normal text-slate-500">
              See what our customers have to say about their journey with us.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                setSubmittedMsg('');
                setShowFormModal(true);
              }}
              className="inline-flex h-10 items-center gap-2 rounded-[10px] bg-gradient-to-r from-[#0F2744] to-[#1B4978] px-5 text-xs font-semibold text-white shadow-[0_6px_16px_rgba(15,39,68,0.20)] transition hover:brightness-110"
            >
              <PenSquare className="h-3.5 w-3.5" />
              Share Your Experience
            </button>
            <Link
              to="/contact"
              className="inline-flex h-10 w-fit items-center gap-2 rounded-[10px] border border-slate-800 bg-white px-5 text-xs font-semibold text-slate-900 shadow-sm transition hover:bg-slate-900 hover:text-white"
            >
              View All <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* Full-Width Continuous Auto-Scrolling Marquee */}
      <div className="mt-10 w-full overflow-hidden py-3">
        <div className="animate-marquee-reviews flex w-max hover:[animation-play-state:paused]">
          {loopReviews.map((rev, idx) => {
            const initials = (rev.customerName || 'EC')
              .split(' ')
              .map((w) => w[0])
              .join('')
              .slice(0, 2)
              .toUpperCase();
            return (
              <div key={`${rev.id}-${idx}`} className="w-[320px] shrink-0 pr-6 sm:w-[370px] lg:w-[400px]">
                <div className="flex h-full flex-col items-center justify-between rounded-[10px] border border-slate-200/80 bg-white px-7 py-8 text-center shadow-[0_6px_22px_rgba(15,39,68,0.10)] transition duration-200 hover:-translate-y-0.5 hover:border-[#1B4978]/40 hover:shadow-[0_14px_32px_rgba(15,39,68,0.16)]">
                  <div className="flex flex-col items-center">
                    <div className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#EDF3FA] bg-gradient-to-br from-[#0F2744] to-[#1B4978] font-display text-lg font-extrabold text-white shadow-sm">
                      {initials}
                    </div>

                    <div className="mt-4 flex gap-1 text-amber-400">
                      {Array.from({ length: rev.rating }).map((_, starIdx) => (
                        <Star key={starIdx} className="h-4 w-4 fill-current" />
                      ))}
                    </div>

                    <p className="mt-4 text-sm leading-relaxed text-slate-600">{rev.comment}</p>
                  </div>

                  <div className="mt-6">
                    <p className="text-sm font-semibold text-slate-900">
                      {rev.customerName}
                    </p>
                    <p className="mt-0.5 text-xs font-semibold text-[#1B4978]">
                      {[rev.city, rev.serviceUsed].filter(Boolean).join(' • ')}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Review Modal */}
      {showFormModal &&
        createPortal(
          <div
            className="fixed inset-0 z-[120] !m-0 flex items-center justify-center bg-[#0F2744]/65 p-4 backdrop-blur-[2px]"
            onClick={() => setShowFormModal(false)}
          >
          <div
            className="relative w-full max-w-md rounded-[10px] bg-white p-6 shadow-elevated"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setShowFormModal(false)}
              aria-label="Close review modal"
              className="absolute right-4 top-4 rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-5 w-5" />
            </button>

            <h3 className="font-display text-xl font-bold text-[#0F2744]">Share Your Experience</h3>
            <p className="mt-1 text-xs text-slate-500">
              Travelled with us recently? Your feedback helps fellow travellers.
            </p>

            {submittedMsg ? (
              <div className="mt-5 rounded-[10px] border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
                <div className="flex items-center gap-2 font-bold">
                  <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                  Review Submitted
                </div>
                <p className="mt-1 text-xs">{submittedMsg}</p>
                <button
                  type="button"
                  onClick={() => setSubmittedMsg('')}
                  className="mt-3 text-xs font-bold text-emerald-800 underline"
                >
                  Write another review
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
                <input
                  type="text"
                  placeholder="Your Name *"
                  value={form.customerName}
                  onChange={(e) => setForm((p) => ({ ...p, customerName: e.target.value }))}
                  className="input-field"
                  required
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="City"
                    value={form.city}
                    onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
                    className="input-field"
                  />
                  <select
                    value={form.rating}
                    onChange={(e) => setForm((p) => ({ ...p, rating: Number(e.target.value) }))}
                    className="input-field"
                  >
                    <option value={5}>5 Stars ★★★★★</option>
                    <option value={4}>4 Stars ★★★★</option>
                    <option value={3}>3 Stars ★★★</option>
                    <option value={2}>2 Stars ★★</option>
                    <option value={1}>1 Star ★</option>
                  </select>
                </div>
                <select
                  value={form.serviceUsed}
                  onChange={(e) => setForm((p) => ({ ...p, serviceUsed: e.target.value }))}
                  className="input-field"
                >
                  <option value="Outstation Cab">Outstation Cab</option>
                  <option value="Airport Transfer">Airport Transfer</option>
                  <option value="Local Taxi">Local Taxi</option>
                  <option value="Tempo Traveller">Tempo Traveller</option>
                  <option value="Tour Package">Tour Package</option>
                </select>
                <textarea
                  rows={3}
                  placeholder="Tell us about your ride & chauffeur... *"
                  value={form.comment}
                  onChange={(e) => setForm((p) => ({ ...p, comment: e.target.value }))}
                  className="input-field"
                  required
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-primary w-full justify-center"
                >
                  <Send className="h-4 w-4 text-[#C8962E]" />
                  {submitting ? 'Submitting...' : 'Submit Review'}
                </button>
              </form>
            )}
          </div>
        </div>,
          document.body
        )}
    </section>
  );
}
