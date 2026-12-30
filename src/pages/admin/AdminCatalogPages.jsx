import { useState, useEffect } from 'react';
import { Plus, Trash2, Upload, Pencil, AlertCircle, CheckCircle2, X, Image as ImageIcon } from 'lucide-react';
import { routeService } from '../../services/routeService';
import { packageService } from '../../services/packageService';
import { galleryService } from '../../services/galleryService';
import Pagination from '../../components/admin/Pagination';

const PAGE_SIZE = 10;

export function AdminRoutesPage() {
  const [routes, setRoutes] = useState([]);
  const [form, setForm] = useState({
    origin: '',
    destination: '',
    distanceKm: 200,
    estimatedDuration: '4 hrs',
    sedanFare: 2800,
    suvFare: 4000,
    tempoFare: 6800,
    highwayInfo: 'Expressway',
    isPopular: true,
  });

  const load = () => routeService.getRoutes().then((r) => setRoutes(r?.data || []));
  useEffect(() => { load(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    await routeService.saveRoute(form);
    setForm((p) => ({ ...p, origin: '', destination: '' }));
    load();
  };

  return (
    <div className="space-y-6">
      <h2 className="font-display text-xl font-extrabold text-[#0F2744]">Outstation Route Manager</h2>
      <form onSubmit={handleAdd} className="card-surface grid gap-3 p-5 sm:grid-cols-4">
        <input type="text" placeholder="Origin *" value={form.origin} onChange={(e) => setForm((p) => ({ ...p, origin: e.target.value }))} className="input-field" required />
        <input type="text" placeholder="Destination *" value={form.destination} onChange={(e) => setForm((p) => ({ ...p, destination: e.target.value }))} className="input-field" required />
        <input type="number" placeholder="Distance Km" value={form.distanceKm} onChange={(e) => setForm((p) => ({ ...p, distanceKm: Number(e.target.value) }))} className="input-field" />
        <input type="text" placeholder="Est. Duration" value={form.estimatedDuration} onChange={(e) => setForm((p) => ({ ...p, estimatedDuration: e.target.value }))} className="input-field" />
        <input type="number" placeholder="Sedan Fare" value={form.sedanFare} onChange={(e) => setForm((p) => ({ ...p, sedanFare: Number(e.target.value) }))} className="input-field" />
        <input type="number" placeholder="SUV Fare" value={form.suvFare} onChange={(e) => setForm((p) => ({ ...p, suvFare: Number(e.target.value) }))} className="input-field" />
        <input type="number" placeholder="Tempo Fare" value={form.tempoFare} onChange={(e) => setForm((p) => ({ ...p, tempoFare: Number(e.target.value) }))} className="input-field" />
        <button type="submit" className="btn-gold justify-center font-bold"><Plus className="h-4 w-4" /> Add Route</button>
      </form>

      <div className="card-surface overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 text-slate-500">
            <tr>
              <th className="px-4 py-3">Route</th>
              <th className="px-4 py-3">Distance</th>
              <th className="px-4 py-3">Sedan</th>
              <th className="px-4 py-3">SUV</th>
              <th className="px-4 py-3">Tempo</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {routes.map((r) => (
              <tr key={r.id}>
                <td className="px-4 py-3 font-bold text-[#0F2744]">{r.origin} → {r.destination}</td>
                <td className="px-4 py-3">{r.distanceKm} km ({r.estimatedDuration})</td>
                <td className="px-4 py-3">₹{r.sedanFare}</td>
                <td className="px-4 py-3">₹{r.suvFare}</td>
                <td className="px-4 py-3">₹{r.tempoFare}</td>
                <td className="px-4 py-3 text-right">
                  <button type="button" onClick={() => routeService.deleteRoute(r.id).then(load)} className="text-rose-600 hover:underline">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function AdminPackagesPage() {
  const INITIAL_PKG = {
    id: '',
    title: '',
    destination: '',
    duration: '4 Days / 3 Nights',
    pricePerPerson: 8999,
    startingPackagePrice: 16999,
    discountPercent: 10,
    imageUrl: '',
    imageAlt: 'EAGLE CABS tour package',
    summary: '',
    highlightsText: 'Private AC Cab\nAll Tolls & State Taxes Included',
    itinerary: [{ day: 1, title: 'Arrival & Sightseeing', description: 'Pickup and local tour.' }],
    inclusionsText: 'Private AC Vehicle\nDriver Allowance\nTolls & Parking',
    exclusionsText: 'Monument Tickets\nMeals & Hotel Stay',
    isTrending: true,
    isActive: true,
  };

  const [packages, setPackages] = useState([]);
  const [pkgPage, setPkgPage] = useState(1);
  const [form, setForm] = useState(INITIAL_PKG);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });
  const [modalError, setModalError] = useState('');

  const load = () => {
    setLoading(true);
    packageService
      .getPackages()
      .then((r) => setPackages(r?.data || []))
      .catch((err) => setFeedback({ type: 'error', text: err?.message || 'Unable to load packages.' }))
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
    setForm(INITIAL_PKG);
    setModalError('');
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setModalError('');
    setForm(INITIAL_PKG);
  };

  const handleImageFile = (file) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setModalError('Package image must be smaller than 5MB.');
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

  const linesToArray = (text = '') =>
    text
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.destination.trim() || !form.imageUrl.trim()) {
      setModalError('Title, destination, and image are required.');
      return;
    }
    setSaving(true);
    setModalError('');
    setFeedback({ type: '', text: '' });
    try {
      const payload = {
        title: form.title.trim(),
        destination: form.destination.trim(),
        duration: form.duration.trim(),
        pricePerPerson: Number(form.pricePerPerson) || 0,
        startingPackagePrice: Number(form.startingPackagePrice) || 0,
        discountPercent: Number(form.discountPercent) || 0,
        imageUrl: form.imageUrl.trim(),
        imageAlt: (form.imageAlt || form.title).trim(),
        summary: form.summary.trim(),
        highlights: linesToArray(form.highlightsText),
        itinerary: (form.itinerary || [])
          .filter((step) => step.title?.trim() || step.description?.trim())
          .map((step, idx) => ({
            day: idx + 1,
            title: (step.title || '').trim(),
            description: (step.description || '').trim(),
          })),
        inclusions: linesToArray(form.inclusionsText),
        exclusions: linesToArray(form.exclusionsText),
        isTrending: Boolean(form.isTrending),
        isActive: Boolean(form.isActive),
      };
      if (form.id) payload.id = form.id;
      await packageService.savePackage(payload);
      setFeedback({
        type: 'success',
        text: form.id ? 'Package updated successfully.' : 'Package added successfully.',
      });
      closeModal();
      load();
    } catch (err) {
      setModalError(err?.message || 'Failed to save package.');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (pkg) => {
    setForm({
      id: pkg.id,
      title: pkg.title || '',
      destination: pkg.destination || '',
      duration: pkg.duration || '',
      pricePerPerson: pkg.pricePerPerson || 0,
      startingPackagePrice: pkg.startingPackagePrice || 0,
      discountPercent: pkg.discountPercent || 0,
      imageUrl: pkg.imageUrl || '',
      imageAlt: pkg.imageAlt || '',
      summary: pkg.summary || '',
      highlightsText: (pkg.highlights || []).join('\n'),
      itinerary: Array.isArray(pkg.itinerary)
        ? pkg.itinerary.map((step, idx) => ({
            day: step.day || idx + 1,
            title: step.title || '',
            description: step.description || '',
          }))
        : [],
      inclusionsText: (pkg.inclusions || []).join('\n'),
      exclusionsText: (pkg.exclusions || []).join('\n'),
      isTrending: Boolean(pkg.isTrending),
      isActive: pkg.isActive !== false,
    });
    setModalError('');
    setIsModalOpen(true);
  };

  const handleAddDay = () => {
    setForm((p) => ({
      ...p,
      itinerary: [
        ...(p.itinerary || []),
        { day: (p.itinerary?.length || 0) + 1, title: '', description: '' },
      ],
    }));
  };

  const handleUpdateDay = (index, field, value) => {
    setForm((p) => ({
      ...p,
      itinerary: (p.itinerary || []).map((step, i) =>
        i === index ? { ...step, [field]: value } : step
      ),
    }));
  };

  const handleRemoveDay = (index) => {
    setForm((p) => ({
      ...p,
      itinerary: (p.itinerary || [])
        .filter((_, i) => i !== index)
        .map((step, idx) => ({ ...step, day: idx + 1 })),
    }));
  };

  const handleToggleActive = async (pkg) => {
    try {
      await packageService.savePackage({ id: pkg.id, isActive: !pkg.isActive });
      load();
    } catch (err) {
      setFeedback({ type: 'error', text: err?.message || 'Could not update status.' });
    }
  };

  const handleDelete = async (id) => {
    try {
      await packageService.deletePackage(id);
      setFeedback({ type: 'success', text: 'Package deleted.' });
      if (form.id === id) closeModal();
      load();
    } catch (err) {
      setFeedback({ type: 'error', text: err?.message || 'Failed to delete package.' });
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
            Tour Package Manager
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Create &amp; manage holiday cab packages — synced directly to the Homepage &amp; Packages page.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 rounded-[10px] bg-gradient-to-r from-[#0F2744] to-[#1B4978] px-5 py-2.5 text-xs font-bold text-white shadow-[0_6px_16px_rgba(15,39,68,0.22)] transition hover:brightness-110"
        >
          <Plus className="h-4 w-4" />
          Add Package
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

      {/* Add / Edit Package Modal */}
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
                  {form.id ? 'Edit Tour Package' : 'Add New Tour Package'}
                </h3>
                <p className="text-[11px] text-slate-500">
                  Fill package details and upload a Base64 image (max 5MB) or paste a URL.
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
                    Package Title *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Golden Triangle Royal Circuit"
                    value={form.title}
                    onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                    className="input-field !rounded-[10px]"
                    required
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                    Destination *
                  </label>
                  <input
                    type="text"
                    placeholder="Delhi • Agra • Jaipur"
                    value={form.destination}
                    onChange={(e) => setForm((p) => ({ ...p, destination: e.target.value }))}
                    className="input-field !rounded-[10px]"
                    required
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                    Duration *
                  </label>
                  <input
                    type="text"
                    placeholder="5 Days / 4 Nights"
                    value={form.duration}
                    onChange={(e) => setForm((p) => ({ ...p, duration: e.target.value }))}
                    className="input-field !rounded-[10px]"
                    required
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                    Starting Package Price (₹) *
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={form.startingPackagePrice}
                    onChange={(e) => setForm((p) => ({ ...p, startingPackagePrice: Number(e.target.value) }))}
                    className="input-field !rounded-[10px]"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                      Per Person (₹)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={form.pricePerPerson}
                      onChange={(e) => setForm((p) => ({ ...p, pricePerPerson: Number(e.target.value) }))}
                      className="input-field !rounded-[10px]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                      Discount (%)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={90}
                      value={form.discountPercent}
                      onChange={(e) => setForm((p) => ({ ...p, discountPercent: Number(e.target.value) }))}
                      className="input-field !rounded-[10px]"
                    />
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                    Summary
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Short package overview..."
                    value={form.summary}
                    onChange={(e) => setForm((p) => ({ ...p, summary: e.target.value }))}
                    className="input-field !rounded-[10px] resize-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                    Highlights (one per line)
                  </label>
                  <textarea
                    rows={2}
                    value={form.highlightsText}
                    onChange={(e) => setForm((p) => ({ ...p, highlightsText: e.target.value }))}
                    className="input-field !rounded-[10px] resize-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <div className="mb-2 flex items-center justify-between">
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                      Day-by-Day Itinerary
                    </label>
                    <button
                      type="button"
                      onClick={handleAddDay}
                      className="inline-flex items-center gap-1 rounded-[10px] border border-[#1B4978]/30 bg-[#EDF3FA] px-2.5 py-1 text-[11px] font-semibold text-[#0F2744] transition hover:bg-[#0F2744] hover:text-white"
                    >
                      <Plus className="h-3.5 w-3.5" /> Add Day
                    </button>
                  </div>

                  {(!form.itinerary || form.itinerary.length === 0) ? (
                    <p className="rounded-[10px] border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-xs text-slate-500">
                      No itinerary days added yet. Click <strong>Add Day</strong> to create Day 1, Day 2, etc.
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      {form.itinerary.map((step, idx) => (
                        <div
                          key={idx}
                          className="rounded-[10px] border border-slate-200 bg-slate-50 p-3"
                        >
                          <div className="mb-2 flex items-center justify-between">
                            <span className="rounded bg-[#0F2744] px-2 py-0.5 text-[10px] font-bold uppercase text-[#C8962E]">
                              Day {idx + 1}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleRemoveDay(idx)}
                              className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-600 hover:underline"
                            >
                              <Trash2 className="h-3.5 w-3.5" /> Remove
                            </button>
                          </div>
                          <div className="space-y-2">
                            <input
                              type="text"
                              placeholder={`Day ${idx + 1} Title (e.g. Arrival & Sightseeing)`}
                              value={step.title}
                              onChange={(e) => handleUpdateDay(idx, 'title', e.target.value)}
                              className="input-field !rounded-[10px] !bg-white"
                            />
                            <input
                              type="text"
                              placeholder={`Day ${idx + 1} Description`}
                              value={step.description}
                              onChange={(e) => handleUpdateDay(idx, 'description', e.target.value)}
                              className="input-field !rounded-[10px] !bg-white"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                    Inclusions (one per line)
                  </label>
                  <textarea
                    rows={2}
                    value={form.inclusionsText}
                    onChange={(e) => setForm((p) => ({ ...p, inclusionsText: e.target.value }))}
                    className="input-field !rounded-[10px] resize-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                    Exclusions (one per line)
                  </label>
                  <textarea
                    rows={2}
                    value={form.exclusionsText}
                    onChange={(e) => setForm((p) => ({ ...p, exclusionsText: e.target.value }))}
                    className="input-field !rounded-[10px] resize-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                    Package Image (URL or Upload Base64) *
                  </label>
                  <div className="flex flex-wrap gap-2">
                    <input
                      type="text"
                      placeholder="Paste Image URL or Upload →"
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

                <div className="sm:col-span-2 flex flex-wrap gap-6">
                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
                    <input
                      type="checkbox"
                      checked={Boolean(form.isTrending)}
                      onChange={(e) => setForm((p) => ({ ...p, isTrending: e.target.checked }))}
                      className="h-4 w-4 rounded border-slate-300"
                    />
                    Trending Package
                  </label>
                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
                    <input
                      type="checkbox"
                      checked={Boolean(form.isActive)}
                      onChange={(e) => setForm((p) => ({ ...p, isActive: e.target.checked }))}
                      className="h-4 w-4 rounded border-slate-300"
                    />
                    Active on Website
                  </label>
                </div>
              </div>

              {form.imageUrl && (
                <div className="overflow-hidden rounded-[10px] border border-slate-200 bg-slate-50 p-2">
                  <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Image Preview
                  </p>
                  <img
                    src={form.imageUrl}
                    alt={form.imageAlt || form.title || 'Preview'}
                    className="h-48 w-full rounded-[10px] bg-white object-contain"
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
                  {saving ? 'Saving...' : form.id ? 'Update Package' : 'Add Package'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Packages List */}
      {loading ? (
        <p className="text-sm text-slate-500">Loading packages...</p>
      ) : packages.length === 0 ? (
        <div className="rounded-[10px] border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
          No tour packages found. Click <strong>Add Package</strong> to create your first one!
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {packages
            .slice((pkgPage - 1) * PAGE_SIZE, pkgPage * PAGE_SIZE)
            .map((p) => (
            <div
              key={p.id}
              className="overflow-hidden rounded-[10px] border border-slate-200/80 bg-white shadow-[0_6px_22px_rgba(15,39,68,0.08)]"
            >
              <div className="border-b border-slate-100 bg-slate-50 p-3">
                <div className="flex h-44 w-full items-center justify-center overflow-hidden rounded-[10px] bg-white">
                  <img
                    src={p.imageUrl}
                    alt={p.imageAlt || p.title}
                    className="h-full w-full object-contain"
                  />
                </div>
              </div>

              <div className="p-4">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="rounded-[10px] bg-[#0F2744] px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#C8962E]">
                    {p.duration}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleToggleActive(p)}
                    className={`rounded-[10px] px-2.5 py-0.5 text-[10px] font-bold uppercase transition ${
                      p.isActive !== false
                        ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                        : 'bg-slate-600 text-white hover:bg-slate-700'
                    }`}
                  >
                    {p.isActive !== false ? 'Active' : 'Hidden'}
                  </button>
                </div>

                <h3 className="line-clamp-1 text-sm font-bold text-[#0F2744]">{p.title}</h3>
                <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">{p.destination}</p>
                <p className="mt-2 text-sm font-extrabold text-[#1B4978]">
                  ₹{Number(p.startingPackagePrice || 0).toLocaleString('en-IN')}
                  {p.discountPercent > 0 && (
                    <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                      {p.discountPercent}% OFF
                    </span>
                  )}
                </p>

                <div className="mt-4 flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
                  <button
                    type="button"
                    onClick={() => handleEdit(p)}
                    className="inline-flex items-center gap-1 rounded-[10px] border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-[#0F2744] hover:bg-[#EDF3FA]"
                  >
                    <Pencil className="h-3.5 w-3.5" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(p.id)}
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
          currentPage={pkgPage}
          totalItems={packages.length}
          pageSize={PAGE_SIZE}
          onPageChange={setPkgPage}
        />
      )}
    </div>
  );
}

export function AdminDestinationsPage() {
  const [cities, setCities] = useState([]);
  const [form, setForm] = useState({ name: '', state: '', cabsAvailable: '100+ Cabs', tagline: '' });

  const load = () => routeService.getDestinations().then((r) => setCities(r?.data || []));
  useEffect(() => { load(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    await routeService.saveDestination(form);
    setForm({ name: '', state: '', cabsAvailable: '100+ Cabs', tagline: '' });
    load();
  };

  return (
    <div className="space-y-6">
      <h2 className="font-display text-xl font-extrabold text-[#0F2744]">Destination & Popular Cities</h2>
      <form onSubmit={handleAdd} className="card-surface grid gap-3 p-5 sm:grid-cols-4">
        <input type="text" placeholder="City Name *" value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} className="input-field" required />
        <input type="text" placeholder="State *" value={form.state} onChange={(e) => setForm((p) => ({ ...p, state: e.target.value }))} className="input-field" required />
        <input type="text" placeholder="Cabs Count" value={form.cabsAvailable} onChange={(e) => setForm((p) => ({ ...p, cabsAvailable: e.target.value }))} className="input-field" />
        <button type="submit" className="btn-gold justify-center font-bold"><Plus className="h-4 w-4" /> Add City</button>
        <input type="text" placeholder="Tagline" value={form.tagline} onChange={(e) => setForm((p) => ({ ...p, tagline: e.target.value }))} className="input-field sm:col-span-4" />
      </form>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cities.map((c) => (
          <div key={c.id} className="card-surface flex flex-col justify-between p-4">
            <div>
              <h3 className="font-display font-bold text-[#0F2744]">{c.name}</h3>
              <p className="text-xs text-slate-500">{c.state} • {c.cabsAvailable}</p>
              <p className="mt-1 text-xs text-slate-600">{c.tagline}</p>
            </div>
            <button type="button" onClick={() => routeService.deleteDestination(c.id).then(load)} className="mt-3 self-end text-xs font-semibold text-rose-600 hover:underline">Delete</button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminGalleryPage() {
  const INITIAL_ITEM = { id: '', image: '', title: '', description: '' };

  const [items, setItems] = useState([]);
  const [galPage, setGalPage] = useState(1);
  const [form, setForm] = useState(INITIAL_ITEM);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });
  const [modalError, setModalError] = useState('');

  const load = () => {
    setLoading(true);
    galleryService
      .getGallery()
      .then((r) => setItems(r?.data || []))
      .catch((err) => setFeedback({ type: 'error', text: err?.message || 'Unable to load gallery.' }))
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
    setForm(INITIAL_ITEM);
    setModalError('');
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setModalError('');
    setForm(INITIAL_ITEM);
  };

  const handleImageFile = (file) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setModalError('Image must be smaller than 5MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((p) => ({ ...p, image: reader.result }));
        setModalError('');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.image.trim() || !form.title.trim()) {
      setModalError('Please upload an image and enter a title.');
      return;
    }
    setSaving(true);
    setModalError('');
    setFeedback({ type: '', text: '' });
    try {
      const payload = {
        image: form.image,
        title: form.title.trim(),
        description: form.description.trim(),
      };
      if (form.id) payload.id = form.id;
      await galleryService.saveGalleryItem(payload);
      setFeedback({
        type: 'success',
        text: form.id ? 'Gallery item updated successfully.' : 'Gallery photo added successfully.',
      });
      closeModal();
      load();
    } catch (err) {
      setModalError(err?.message || 'Failed to save gallery item.');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (item) => {
    setForm({
      id: item.id,
      image: item.image || '',
      title: item.title || '',
      description: item.description || '',
    });
    setModalError('');
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    try {
      await galleryService.deleteGalleryItem(id);
      setFeedback({ type: 'success', text: 'Gallery item deleted.' });
      if (form.id === id) closeModal();
      load();
    } catch (err) {
      setFeedback({ type: 'error', text: err?.message || 'Failed to delete gallery item.' });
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
            Gallery Manager
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Manage photos with image, title, and description — automatically synced to the website gallery.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 rounded-[10px] bg-gradient-to-r from-[#0F2744] to-[#1B4978] px-5 py-2.5 text-xs font-bold text-white shadow-[0_6px_16px_rgba(15,39,68,0.22)] transition hover:brightness-110"
        >
          <Plus className="h-4 w-4" />
          Add Photo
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

      {/* Add / Edit Gallery Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 !m-0 flex items-center justify-center bg-[#0F2744]/60 p-4 backdrop-blur-[2px]"
          onClick={closeModal}
        >
          <div
            className="no-scrollbar relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-[10px] border border-slate-200/80 border-t-4 border-t-[#0F2744] bg-white shadow-[0_24px_60px_rgba(15,39,68,0.3)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
              <div>
                <h3 className="text-lg font-extrabold tracking-tight text-[#0F2744]">
                  {form.id ? 'Edit Gallery Photo' : 'Add Gallery Photo'}
                </h3>
                <p className="text-[11px] text-slate-500">
                  Upload image (max 5MB), enter title and description.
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

              <div>
                <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                  Title *
                </label>
                <input
                  type="text"
                  placeholder="e.g. Innova Crysta Hill Trip"
                  value={form.title}
                  onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                  className="input-field !rounded-[10px]"
                  required
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                  Description
                </label>
                <textarea
                  rows={3}
                  placeholder="Write a short description about this photo..."
                  value={form.description}
                  onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                  className="input-field !rounded-[10px] resize-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                  Image *
                </label>
                <label className="flex cursor-pointer items-center justify-center gap-2 rounded-[10px] border-2 border-dashed border-[#1B4978]/35 bg-[#EDF3FA]/60 px-4 py-4 text-xs font-semibold text-[#0F2744] transition hover:border-[#0F2744] hover:bg-[#EDF3FA]">
                  <Upload className="h-4 w-4" />
                  {form.image ? 'Change Image' : 'Click to Upload Image (JPG, PNG, WebP)'}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(e) => handleImageFile(e.target.files?.[0])}
                  />
                </label>
              </div>

              {form.image && (
                <div className="overflow-hidden rounded-[10px] border border-slate-200 bg-slate-50 p-2">
                  <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Image Preview
                  </p>
                  <img
                    src={form.image}
                    alt={form.title || 'Preview'}
                    className="h-52 w-full rounded-[10px] bg-white object-contain"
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
                  {saving ? 'Saving...' : form.id ? 'Update Photo' : 'Add Photo'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Gallery List */}
      {loading ? (
        <p className="text-sm text-slate-500">Loading gallery...</p>
      ) : items.length === 0 ? (
        <div className="rounded-[10px] border border-slate-200 bg-white p-12 text-center shadow-[0_6px_22px_rgba(15,39,68,0.06)]">
          <ImageIcon className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-3 text-sm font-semibold text-slate-600">
            No gallery photos yet. Click <strong>Add Photo</strong> to upload your first one!
          </p>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {items
            .slice((galPage - 1) * PAGE_SIZE, galPage * PAGE_SIZE)
            .map((g) => (
            <div
              key={g.id}
              className="overflow-hidden rounded-[10px] border border-slate-200/80 bg-white shadow-[0_6px_22px_rgba(15,39,68,0.08)]"
            >
              <div className="border-b border-slate-100 bg-slate-50 p-3">
                <div className="flex h-48 w-full items-center justify-center overflow-hidden rounded-[10px] bg-white">
                  <img
                    src={g.image}
                    alt={g.title}
                    className="h-full w-full object-contain"
                  />
                </div>
              </div>

              <div className="p-4">
                <h3 className="line-clamp-1 text-sm font-bold text-[#0F2744]">{g.title}</h3>
                {g.description && (
                  <p className="mt-1 line-clamp-2 text-xs text-slate-500">{g.description}</p>
                )}

                <div className="mt-4 flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
                  <button
                    type="button"
                    onClick={() => handleEdit(g)}
                    className="inline-flex items-center gap-1 rounded-[10px] border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-[#0F2744] hover:bg-[#EDF3FA]"
                  >
                    <Pencil className="h-3.5 w-3.5" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(g.id)}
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
          currentPage={galPage}
          totalItems={items.length}
          pageSize={PAGE_SIZE}
          onPageChange={setGalPage}
        />
      )}
    </div>
  );
}
