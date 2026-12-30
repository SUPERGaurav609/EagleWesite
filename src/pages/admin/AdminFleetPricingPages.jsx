import { useState, useEffect } from 'react';
import { Plus, Trash2, Save, Upload, Pencil, AlertCircle, CheckCircle2, X, Car } from 'lucide-react';
import { fleetService } from '../../services/fleetService';
import { VEHICLE_CATEGORIES } from '../../constants/schemas';
import Pagination from '../../components/admin/Pagination';

const PAGE_SIZE = 10;

export function AdminVehiclesPage() {
  const INITIAL_VEHICLE = {
    id: '',
    title: '',
    type: 'Sedan',
    pricePerKm: 12,
    message: '',
    imageUrl: '',
    featuresText: 'Dual Airbags\nGPS Tracked\nUSB Charging\nFirst Aid Kit',
    isActive: true,
  };

  const VEHICLE_TYPES = [
    'Sedan',
    'Hatchback',
    'MPV',
    'SUV',
    'Tempo Traveller',
    'Mini Bus',
    'Luxury Car',
    'Premium',
  ];

  const [fleet, setFleet] = useState([]);
  const [page, setPage] = useState(1);
  const [form, setForm] = useState(INITIAL_VEHICLE);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });
  const [modalError, setModalError] = useState('');

  const load = () => {
    setLoading(true);
    fleetService
      .getFleet()
      .then((r) => setFleet(r?.data || []))
      .catch((err) => setFeedback({ type: 'error', text: err?.message || 'Unable to load fleet.' }))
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
    setForm(INITIAL_VEHICLE);
    setModalError('');
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setModalError('');
    setForm(INITIAL_VEHICLE);
  };

  const handleImageFile = (file) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setModalError('Vehicle image must be smaller than 5MB.');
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
      setModalError('Vehicle title and image are required.');
      return;
    }
    setSaving(true);
    setModalError('');
    setFeedback({ type: '', text: '' });
    try {
      const payload = {
        title: form.title.trim(),
        type: form.type || 'Sedan',
        pricePerKm: Number(form.pricePerKm) || 0,
        message: form.message.trim(),
        imageUrl: form.imageUrl.trim(),
        features: form.featuresText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        isActive: Boolean(form.isActive),
      };
      if (form.id) payload.id = form.id;
      await fleetService.saveVehicle(payload);
      setFeedback({
        type: 'success',
        text: form.id ? 'Vehicle updated successfully.' : 'Vehicle added to fleet successfully.',
      });
      closeModal();
      load();
    } catch (err) {
      setModalError(err?.message || 'Failed to save vehicle.');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (v) => {
    setForm({
      id: v.id,
      title: v.title || v.name || '',
      type: v.type || v.category || 'Sedan',
      pricePerKm: v.pricePerKm ?? v.ratePerKm ?? 0,
      message: v.message || v.description || '',
      imageUrl: v.imageUrl || '',
      featuresText: (v.features || ['Dual Airbags', 'GPS Tracked', 'USB Charging', 'First Aid Kit']).join('\n'),
      isActive: v.isActive !== false,
    });
    setModalError('');
    setIsModalOpen(true);
  };

  const handleToggleActive = async (v) => {
    try {
      await fleetService.saveVehicle({ id: v.id, isActive: !v.isActive });
      load();
    } catch (err) {
      setFeedback({ type: 'error', text: err?.message || 'Could not update status.' });
    }
  };

  const handleDelete = async (id) => {
    try {
      await fleetService.deleteVehicle(id);
      setFeedback({ type: 'success', text: 'Vehicle deleted from fleet.' });
      if (form.id === id) closeModal();
      load();
    } catch (err) {
      setFeedback({ type: 'error', text: err?.message || 'Failed to delete vehicle.' });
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
            Our Fleet &amp; Tempo Traveller
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Simple fleet manager — image, title, price per km, message &amp; features.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 rounded-[10px] bg-gradient-to-r from-[#0F2744] to-[#1B4978] px-5 py-2.5 text-xs font-bold text-white shadow-[0_6px_16px_rgba(15,39,68,0.22)] transition hover:brightness-110"
        >
          <Plus className="h-4 w-4" />
          Add Vehicle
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

      {/* Simplified Add / Edit Vehicle Modal */}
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
                  {form.id ? 'Edit Vehicle' : 'Add New Vehicle'}
                </h3>
                <p className="text-[11px] text-slate-500">
                  Add title, price/km, message, features &amp; upload Base64 image.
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

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                    Title *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Maruti Swift Dzire"
                    value={form.title}
                    onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                    className="input-field !rounded-[10px]"
                    required
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                    Vehicle Type *
                  </label>
                  <select
                    value={form.type}
                    onChange={(e) => setForm((p) => ({ ...p, type: e.target.value }))}
                    className="input-field !rounded-[10px]"
                  >
                    {VEHICLE_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                    Price per km (₹) *
                  </label>
                  <input
                    type="number"
                    min={0}
                    placeholder="e.g. 11"
                    value={form.pricePerKm}
                    onChange={(e) => setForm((p) => ({ ...p, pricePerKm: e.target.value }))}
                    className="input-field !rounded-[10px]"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                  Message / Description
                </label>
                <textarea
                  rows={2}
                  placeholder="Short description about this vehicle..."
                  value={form.message}
                  onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
                  className="input-field !rounded-[10px] resize-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                  Features (one per line)
                </label>
                <textarea
                  rows={3}
                  value={form.featuresText}
                  onChange={(e) => setForm((p) => ({ ...p, featuresText: e.target.value }))}
                  className="input-field !rounded-[10px] resize-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                  Image (Upload Base64 or Paste URL) *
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

              {form.imageUrl && (
                <div className="overflow-hidden rounded-[10px] border border-slate-200 bg-slate-50 p-2">
                  <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Image Preview
                  </p>
                  <img
                    src={form.imageUrl}
                    alt={form.title || 'Preview'}
                    className="h-44 w-full rounded-[10px] bg-white object-contain"
                  />
                </div>
              )}

              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={Boolean(form.isActive)}
                  onChange={(e) => setForm((p) => ({ ...p, isActive: e.target.checked }))}
                  className="h-4 w-4 rounded border-slate-300"
                />
                Active on Website
              </label>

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
                  {saving ? 'Saving...' : form.id ? 'Update Vehicle' : 'Add Vehicle'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Fleet Cards Grid */}
      {loading ? (
        <p className="text-sm text-slate-500">Loading fleet vehicles...</p>
      ) : fleet.length === 0 ? (
        <div className="rounded-[10px] border border-slate-200 bg-white p-12 text-center shadow-[0_6px_22px_rgba(15,39,68,0.06)]">
          <Car className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-3 text-sm font-semibold text-slate-600">
            No vehicles added yet. Click <strong>Add Vehicle</strong> to create your first one!
          </p>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {fleet
            .slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
            .map((v) => (
            <div
              key={v.id}
              className="overflow-hidden rounded-[10px] border border-slate-200/80 bg-white shadow-[0_6px_22px_rgba(15,39,68,0.08)]"
            >
              <div className="border-b border-slate-100 bg-slate-50 p-3">
                <div className="flex h-44 w-full items-center justify-center overflow-hidden rounded-[10px] bg-white">
                  <img
                    src={v.imageUrl}
                    alt={v.title || v.name}
                    className="h-full w-full object-contain"
                  />
                </div>
              </div>

              <div className="p-4">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded-[10px] bg-[#EDF3FA] px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#1B4978]">
                      {v.type || v.category || 'Sedan'}
                    </span>
                    <span className="rounded-[10px] bg-[#0F2744] px-2.5 py-0.5 text-[11px] font-bold text-[#C8962E]">
                      ₹{v.pricePerKm ?? v.ratePerKm}/km
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleActive(v)}
                    className={`rounded-[10px] px-2.5 py-0.5 text-[10px] font-bold uppercase transition ${
                      v.isActive !== false
                        ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                        : 'bg-slate-600 text-white hover:bg-slate-700'
                    }`}
                  >
                    {v.isActive !== false ? 'Active' : 'Hidden'}
                  </button>
                </div>

                <h3 className="line-clamp-1 text-sm font-bold text-[#0F2744]">{v.title || v.name}</h3>
                {(v.message || v.description) && (
                  <p className="mt-1 line-clamp-2 text-xs text-slate-500">{v.message || v.description}</p>
                )}

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {(v.features || []).slice(0, 4).map((f) => (
                    <span
                      key={f}
                      className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600"
                    >
                      {f}
                    </span>
                  ))}
                </div>

                <div className="mt-4 flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
                  <button
                    type="button"
                    onClick={() => handleEdit(v)}
                    className="inline-flex items-center gap-1 rounded-[10px] border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-[#0F2744] hover:bg-[#EDF3FA]"
                  >
                    <Pencil className="h-3.5 w-3.5" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(v.id)}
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
          totalItems={fleet.length}
          pageSize={PAGE_SIZE}
          onPageChange={setPage}
        />
      )}
    </div>
  );
}

export function AdminCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ name: '', seatRange: '', startingRate: 15, description: '' });

  const load = () => fleetService.getCategories().then((r) => setCategories(r?.data || []));
  useEffect(() => { load(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    await fleetService.saveCategory(form);
    setForm({ name: '', seatRange: '', startingRate: 15, description: '' });
    load();
  };

  return (
    <div className="space-y-6">
      <h2 className="font-display text-xl font-extrabold text-[#0F2744]">Vehicle Category Management</h2>
      <form onSubmit={handleAdd} className="card-surface grid gap-3 p-5 sm:grid-cols-4">
        <input
          type="text"
          placeholder="Category Name *"
          value={form.name}
          onChange={(e) => setForm((p) => ({ ...p, name: e.target.value.toUpperCase() }))}
          className="input-field"
          required
        />
        <input
          type="text"
          placeholder="Seat Range (e.g. 6+1 Seats)"
          value={form.seatRange}
          onChange={(e) => setForm((p) => ({ ...p, seatRange: e.target.value }))}
          className="input-field"
          required
        />
        <input
          type="number"
          placeholder="Starting ₹/km"
          value={form.startingRate}
          onChange={(e) => setForm((p) => ({ ...p, startingRate: Number(e.target.value) }))}
          className="input-field"
        />
        <button type="submit" className="btn-gold justify-center font-bold">
          <Plus className="h-4 w-4" /> Add Category
        </button>
        <input
          type="text"
          placeholder="Description"
          value={form.description}
          onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
          className="input-field sm:col-span-4"
        />
      </form>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((c) => (
          <div key={c.id} className="card-surface flex flex-col justify-between p-5">
            <div>
              <div className="flex items-center justify-between">
                <h3 className="font-display text-base font-bold text-[#0F2744]">{c.name}</h3>
                <span className="text-xs font-bold text-[#C8962E]">From ₹{c.startingRate}/km</span>
              </div>
              <p className="text-xs text-slate-500">{c.seatRange}</p>
              <p className="mt-2 text-xs text-slate-600">{c.description}</p>
            </div>
            <button
              type="button"
              onClick={() => fleetService.deleteCategory(c.id).then(load)}
              className="mt-4 self-end text-xs font-semibold text-rose-600 hover:underline"
            >
              Delete
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminPricingPage() {
  const [fleet, setFleet] = useState([]);
  const [savedId, setSavedId] = useState('');

  useEffect(() => {
    fleetService.getFleet().then((r) => setFleet(r?.data || []));
  }, []);

  const updateLocalRow = (id, field, val) => {
    setFleet((prev) => prev.map((v) => (v.id === id ? { ...v, [field]: Number(val) } : v)));
  };

  const handleSaveRow = async (item) => {
    await fleetService.saveVehicle(item);
    setSavedId(item.id);
    setTimeout(() => setSavedId(''), 2000);
  };

  return (
    <div className="space-y-5">
      <h2 className="font-display text-xl font-extrabold text-[#0F2744]">Pricing & Tariff Controls</h2>
      <div className="card-surface overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 text-slate-500">
            <tr>
              <th className="px-4 py-3">Vehicle</th>
              <th className="px-4 py-3">Base Fare (₹)</th>
              <th className="px-4 py-3">Outstation ₹/km</th>
              <th className="px-4 py-3">Driver Allowance/day</th>
              <th className="px-4 py-3">Local 8Hr/80Km (₹)</th>
              <th className="px-4 py-3 text-right">Save</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {fleet.map((v) => (
              <tr key={v.id}>
                <td className="px-4 py-3 font-bold text-[#0F2744]">
                  {v.name} <span className="text-[10px] text-slate-400">({v.category})</span>
                </td>
                <td className="px-4 py-2">
                  <input
                    type="number"
                    value={v.baseFare}
                    onChange={(e) => updateLocalRow(v.id, 'baseFare', e.target.value)}
                    className="input-field w-24 py-1.5"
                  />
                </td>
                <td className="px-4 py-2">
                  <input
                    type="number"
                    value={v.ratePerKm}
                    onChange={(e) => updateLocalRow(v.id, 'ratePerKm', e.target.value)}
                    className="input-field w-20 py-1.5"
                  />
                </td>
                <td className="px-4 py-2">
                  <input
                    type="number"
                    value={v.driverAllowancePerDay}
                    onChange={(e) => updateLocalRow(v.id, 'driverAllowancePerDay', e.target.value)}
                    className="input-field w-24 py-1.5"
                  />
                </td>
                <td className="px-4 py-2">
                  <input
                    type="number"
                    value={v.local8Hr80KmRate}
                    onChange={(e) => updateLocalRow(v.id, 'local8Hr80KmRate', e.target.value)}
                    className="input-field w-24 py-1.5"
                  />
                </td>
                <td className="px-4 py-2 text-right">
                  <button
                    type="button"
                    onClick={() => handleSaveRow(v)}
                    className="btn-primary px-3 py-1.5 text-[11px]"
                  >
                    <Save className="h-3.5 w-3.5" />
                    {savedId === v.id ? 'Saved!' : 'Save'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
