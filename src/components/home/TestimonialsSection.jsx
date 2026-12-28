import { useState, useEffect } from 'react';
import { Star, Quote, Send, CheckCircle2 } from 'lucide-react';
import { reviewService } from '../../services/reviewService';

export default function TestimonialsSection() {
  const [reviews, setReviews] = useState([]);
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

  return (
    <section className="bg-white py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#C8962E]">
              Traveller Stories
            </span>
            <h2 className="mt-2 font-display text-3xl font-extrabold text-[#0F2744]">
              Trusted by Thousands of Families & Corporate Flyers
            </h2>
          </div>
          <p className="max-w-md text-sm text-slate-600">
            4.9 / 5 average rating across outstation trips, airport pickups, and multi-day tour packages.
          </p>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-3">
          {/* Approved Reviews */}
          <div className="grid gap-5 sm:grid-cols-2 lg:col-span-2">
            {reviews.slice(0, 4).map((rev) => (
              <div key={rev.id} className="card-surface flex flex-col justify-between p-6">
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex gap-1 text-[#C8962E]">
                      {Array.from({ length: rev.rating }).map((_, idx) => (
                        <Star key={idx} className="h-4 w-4 fill-current" />
                      ))}
                    </div>
                    <Quote className="h-5 w-5 text-slate-200" />
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-slate-700">“{rev.comment}”</p>
                </div>
                <div className="mt-5 border-t border-slate-100 pt-4">
                  <p className="font-display text-sm font-bold text-[#0F2744]">{rev.customerName}</p>
                  <p className="text-xs text-slate-500">
                    {rev.city} • {rev.serviceUsed}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Share Your Experience Form */}
          <div className="card-surface border-2 border-[#0F2744]/10 bg-slate-50/70 p-6">
            <h3 className="font-display text-xl font-bold text-[#0F2744]">Share Your Experience</h3>
            <p className="mt-1 text-xs text-slate-500">
              Travelled with us recently? Your feedback helps fellow travellers.
            </p>

            {submittedMsg ? (
              <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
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
        </div>
      </div>
    </section>
  );
}
