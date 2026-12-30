import { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, X, AlertCircle, CheckCircle2, MapPin, Route as RouteIcon, Eye, Search, Star, Upload } from 'lucide-react';
import { routeService } from '../../services/routeService';
import { fleetService } from '../../services/fleetService';
import RichTextEditor from '../../components/common/RichTextEditor';
import Pagination from '../../components/admin/Pagination';

const PAGE_SIZE = 10;

const toSlug = (text = '') =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

export function AdminCitiesPage() {
  const INITIAL_CITY = {
    id: '',
    name: '',
    state: '',
    cabsAvailable: '100+ Cabs',
    tagline: 'Local & Outstation Hub',
    imageUrl: '',
    blogContent: '',
    isActive: true,
  };

  const [cities, setCities] = useState([]);
  const [form, setForm] = useState(INITIAL_CITY);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [viewCity, setViewCity] = useState(null);
  const [cityPage, setCityPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });
  const [modalError, setModalError] = useState('');

  const load = () => {
    setLoading(true);
    routeService
      .getDestinations()
      .then((r) => setCities(r?.data || []))
      .catch(() => setCities([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const openAdd = () => {
    setForm(INITIAL_CITY);
    setModalError('');
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setModalError('');
    setForm(INITIAL_CITY);
  };

  const handleCityImage = (file) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setModalError('City image must be smaller than 5MB.');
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
    if (!form.name.trim()) {
      setModalError('City name is required.');
      return;
    }
    setSaving(true);
    setModalError('');
    try {
      const payload = {
        name: form.name.trim(),
        slug: toSlug(form.name),
        state: form.state.trim() || 'India',
        cabsAvailable: form.cabsAvailable.trim() || '100+ Cabs',
        tagline: form.tagline.trim(),
        imageUrl: form.imageUrl.trim(),
        blogContent: form.blogContent || '',
        isActive: Boolean(form.isActive),
      };
      if (form.id) payload.id = form.id;
      await routeService.saveDestination(payload);
      setFeedback({ type: 'success', text: form.id ? 'City updated.' : 'City added.' });
      closeModal();
      load();
    } catch (err) {
      setModalError(err?.message || 'Failed to save city.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="space-y-6"
      style={{ fontFamily: "'Roboto Variable', 'Roboto', system-ui, sans-serif" }}
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-[#0F2744]">Cities Manager</h2>
          <p className="mt-1 text-xs text-slate-500">
            Add cities (e.g. Lucknow, Delhi) — each gets its own URL: <strong>/city/lucknow</strong>
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-2 rounded-[10px] bg-gradient-to-r from-[#0F2744] to-[#1B4978] px-5 py-2.5 text-xs font-bold text-white shadow-[0_6px_16px_rgba(15,39,68,0.22)] transition hover:brightness-110"
        >
          <Plus className="h-4 w-4" /> Add City
        </button>
      </div>

      {feedback.text && (
        <div className="flex items-center gap-2 rounded-[10px] border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
          <CheckCircle2 className="h-4 w-4" /> {feedback.text}
        </div>
      )}

      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 !m-0 flex items-center justify-center bg-[#0F2744]/65 p-4 backdrop-blur-[2px]"
          onClick={closeModal}
        >
          <div
            className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-[8px] border border-slate-200 bg-white shadow-[0_24px_60px_rgba(15,39,68,0.35)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex shrink-0 items-center justify-between bg-gradient-to-r from-[#0F2744] to-[#1B4978] px-6 py-4 text-white">
              <div>
                <h3 className="text-lg font-extrabold tracking-tight">
                  {form.id ? 'Edit City' : 'Add New City'}
                </h3>
                <p className="text-[11px] text-slate-200">
                  Add city image &amp; write SEO travel guide / blog shown on /city/{toSlug(form.name || 'city')}.
                </p>
              </div>
              <button
                type="button"
                onClick={closeModal}
                className="inline-flex h-8 w-8 items-center justify-center rounded-[10px] bg-white/10 text-white hover:bg-white/20"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
              <div className="no-scrollbar flex-1 space-y-4 overflow-y-auto p-6">
                {modalError && (
                  <div className="flex items-center gap-2 rounded-[10px] border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
                    <AlertCircle className="h-4 w-4" /> {modalError}
                  </div>
                )}

                <div className="grid gap-3.5 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                      City Name *
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Lucknow"
                      value={form.name}
                      onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                      className="input-field !rounded-[10px]"
                      required
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                      State
                    </label>
                    <input
                      type="text"
                      placeholder="Uttar Pradesh"
                      value={form.state}
                      onChange={(e) => setForm((p) => ({ ...p, state: e.target.value }))}
                      className="input-field !rounded-[10px]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                      Cabs Count
                    </label>
                    <input
                      type="text"
                      placeholder="150+ Cabs"
                      value={form.cabsAvailable}
                      onChange={(e) => setForm((p) => ({ ...p, cabsAvailable: e.target.value }))}
                      className="input-field !rounded-[10px]"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                    Tagline
                  </label>
                  <input
                    type="text"
                    placeholder="Local & Outstation Hub"
                    value={form.tagline}
                    onChange={(e) => setForm((p) => ({ ...p, tagline: e.target.value }))}
                    className="input-field !rounded-[10px]"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                    City Banner Image (Upload Base64 or Paste URL)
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
                        onChange={(e) => handleCityImage(e.target.files?.[0])}
                      />
                    </label>
                  </div>
                  {form.imageUrl && (
                    <div className="mt-2 overflow-hidden rounded-[8px] border border-slate-200 bg-slate-50 p-2">
                      <img
                        src={form.imageUrl}
                        alt={form.name || 'City preview'}
                        className="h-36 w-full rounded-[10px] bg-white object-contain"
                      />
                    </div>
                  )}
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                    City Blog / Travel Guide (Rich Text Editor)
                  </label>
                  <RichTextEditor
                    value={form.blogContent}
                    onChange={(html) => setForm((p) => ({ ...p, blogContent: html }))}
                    placeholder="Write detailed city cab service info, top places to visit, travel tips..."
                  />
                </div>
              </div>

              <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-6 py-3.5">
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={Boolean(form.isActive)}
                    onChange={(e) => setForm((p) => ({ ...p, isActive: e.target.checked }))}
                    className="h-4 w-4 rounded"
                  />
                  Active on Website
                </label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="rounded-[10px] border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-[10px] bg-gradient-to-r from-[#0F2744] to-[#1B4978] px-5 py-2 text-xs font-bold text-white"
                  >
                    {saving ? 'Saving...' : form.id ? 'Update City' : 'Add City'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {loading ? (
        <p className="text-sm text-slate-500">Loading cities...</p>
      ) : cities.length === 0 ? (
        <div className="rounded-[10px] border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          No cities added yet. Click <strong>Add City</strong> to add your first city.
        </div>
      ) : (
        <div className="overflow-hidden rounded-[10px] border border-slate-200/80 border-t-4 border-t-[#0F2744] bg-white shadow-[0_6px_22px_rgba(15,39,68,0.08)]">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-600">
                <tr>
                  <th className="whitespace-nowrap px-4 py-3.5">City</th>
                  <th className="whitespace-nowrap px-4 py-3.5">State</th>
                  <th className="whitespace-nowrap px-4 py-3.5">Slug URL</th>
                  <th className="whitespace-nowrap px-4 py-3.5">Cabs</th>
                  <th className="px-4 py-3.5">Tagline</th>
                  <th className="whitespace-nowrap px-4 py-3.5">Status</th>
                  <th className="whitespace-nowrap px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {cities
                  .slice((cityPage - 1) * PAGE_SIZE, cityPage * PAGE_SIZE)
                  .map((c) => (
                  <tr key={c.id} className="transition hover:bg-slate-50">
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <span className="inline-flex items-center gap-1.5 font-bold text-[#0F2744]">
                        <MapPin className="h-3.5 w-3.5 text-[#C8962E]" />
                        {c.name}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 font-medium text-slate-700">
                      {c.state || '-'}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 font-mono text-[11px] font-semibold text-[#1B4978]">
                      /city/{c.slug}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <span className="rounded-[10px] bg-[#EDF3FA] px-2.5 py-0.5 text-[11px] font-bold text-[#0F2744]">
                        {c.cabsAvailable}
                      </span>
                    </td>
                    <td className="max-w-[240px] px-4 py-3.5 text-slate-700">
                      <p className="line-clamp-1">{c.tagline || '-'}</p>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <button
                        type="button"
                        onClick={async () => {
                          await routeService.saveDestination({
                            id: c.id,
                            isActive: !(c.isActive !== false),
                          });
                          load();
                        }}
                        title="Click to toggle Active / Inactive"
                        className={`rounded-[10px] px-2.5 py-1 text-[10px] font-bold uppercase transition ${
                          c.isActive !== false
                            ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                            : 'bg-slate-500 text-white hover:bg-slate-600'
                        }`}
                      >
                        {c.isActive !== false ? 'Active' : 'Inactive'}
                      </button>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setViewCity(c)}
                          title="View city details"
                          aria-label="View city details"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-[10px] border border-slate-200 bg-slate-50 text-[#1B4978] transition hover:bg-[#EDF3FA]"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setForm({
                              id: c.id,
                              name: c.name,
                              state: c.state || '',
                              cabsAvailable: c.cabsAvailable || '',
                              tagline: c.tagline || '',
                              imageUrl: c.imageUrl || '',
                              blogContent: c.blogContent || '',
                              isActive: c.isActive !== false,
                            });
                            setIsModalOpen(true);
                          }}
                          title="Edit city"
                          aria-label="Edit city"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-[10px] border border-slate-200 bg-slate-50 text-[#0F2744] transition hover:bg-[#EDF3FA]"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => routeService.deleteDestination(c.id).then(load)}
                          title="Delete city"
                          aria-label="Delete city"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-[10px] text-rose-600 transition hover:bg-rose-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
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
              currentPage={cityPage}
              totalItems={cities.length}
              pageSize={PAGE_SIZE}
              onPageChange={setCityPage}
            />
          </div>
        </div>
      )}

      {/* View City Details Modal */}
      {viewCity && (
        <div
          className="fixed inset-0 z-50 !m-0 flex items-center justify-center bg-[#0F2744]/65 p-4 backdrop-blur-[2px]"
          onClick={() => setViewCity(null)}
        >
          <div
            className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-[8px] border border-slate-200 bg-white shadow-[0_24px_60px_rgba(15,39,68,0.35)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex shrink-0 items-center justify-between bg-gradient-to-r from-[#0F2744] to-[#1B4978] px-6 py-4 text-white">
              <div>
                <h3 className="text-lg font-extrabold tracking-tight">{viewCity.name}</h3>
                <p className="mt-0.5 font-mono text-[11px] text-slate-200">
                  {viewCity.state} • /city/{viewCity.slug}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setViewCity(null)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-[10px] bg-white/10 text-white hover:bg-white/20"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="no-scrollbar flex-1 space-y-4 overflow-y-auto p-6">
              {viewCity.imageUrl && (
                <div className="overflow-hidden rounded-[8px] border border-slate-200 bg-slate-50 p-2">
                  <img
                    src={viewCity.imageUrl}
                    alt={viewCity.name}
                    className="h-48 w-full rounded-[10px] bg-white object-contain"
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-3">
                <div className="rounded-[8px] border border-slate-200/80 bg-slate-50 px-3 py-2.5">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Cabs
                  </p>
                  <p className="mt-1 font-bold text-[#0F2744]">{viewCity.cabsAvailable}</p>
                </div>
                <div className="rounded-[8px] border border-slate-200/80 bg-slate-50 px-3 py-2.5">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Status
                  </p>
                  <span
                    className={`mt-1 inline-block rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                      viewCity.isActive !== false
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {viewCity.isActive !== false ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <div className="col-span-2 rounded-[8px] border border-slate-200/80 bg-slate-50 px-3 py-2.5 sm:col-span-1">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Tagline
                  </p>
                  <p className="mt-1 font-semibold text-[#0F2744]">{viewCity.tagline || '—'}</p>
                </div>
              </div>

              {viewCity.blogContent ? (
                <div className="rounded-[8px] border border-slate-200/80 border-l-4 border-l-[#1B4978] bg-[#F8FAFC] p-4">
                  <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-[#1B4978]">
                    City Blog / Travel Guide
                  </p>
                  <div
                    className="text-xs leading-relaxed text-slate-700 [&_a]:text-[#1B4978] [&_a]:underline [&_h2]:my-2 [&_h2]:text-base [&_h2]:font-bold [&_h2]:text-[#0F2744] [&_h3]:my-1.5 [&_h3]:text-sm [&_h3]:font-bold [&_h3]:text-[#1B4978] [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:my-1 [&_ul]:list-disc [&_ul]:pl-5"
                    dangerouslySetInnerHTML={{ __html: viewCity.blogContent }}
                  />
                </div>
              ) : (
                <p className="rounded-[8px] border border-dashed border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-500">
                  No blog content added yet for {viewCity.name}.
                </p>
              )}
            </div>

            <div className="flex shrink-0 justify-end border-t border-slate-200 bg-slate-50 px-6 py-3.5">
              <button
                type="button"
                onClick={() => setViewCity(null)}
                className="rounded-[10px] bg-[#0F2744] px-5 py-2 text-xs font-bold text-white hover:bg-[#1B4978]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const DEFAULT_VEHICLE_PRICES = [
  { type: 'Sedan', name: 'Swift Dzire', price: 1499 },
  { type: 'MPV', name: 'Maruti Ertiga', price: 1999 },
  { type: 'SUV', name: 'Innova Crysta', price: 2799 },
  { type: 'Tempo Traveller', name: '17 Seater Traveller', price: 5499 },
];

export function AdminRoutesPage() {
  const INITIAL_ROUTE = {
    id: '',
    city: '',
    origin: '',
    destination: '',
    distanceKm: 90,
    estimatedDuration: '2 hrs',
    description: '',
    vehiclePrices: [],
    isPopular: true,
    isActive: true,
  };

  const [routes, setRoutes] = useState([]);
  const [cities, setCities] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [cityFilter, setCityFilter] = useState('');
  const [fleet, setFleet] = useState([]);
  const [selectedVehicles, setSelectedVehicles] = useState({});
  const [customPrices, setCustomPrices] = useState({});
  const [form, setForm] = useState(INITIAL_ROUTE);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [viewRoute, setViewRoute] = useState(null);
  const [routePage, setRoutePage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });
  const [modalError, setModalError] = useState('');

  const load = () => {
    setLoading(true);
    Promise.all([
      routeService.getRoutes(),
      routeService.getDestinations(),
      fleetService.getFleet(),
    ])
      .then(([rRes, cRes, fRes]) => {
        setRoutes(rRes?.data || []);
        setCities(cRes?.data || []);
        setFleet((fRes?.data || []).filter((v) => v.isActive !== false));
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    if (!viewRoute) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setViewRoute(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [viewRoute]);

  const calcAutoPrice = (distanceKm, vehicle) => {
    const dist = Math.max(0, Number(distanceKm) || 0);
    const rate = Math.max(0, Number(vehicle?.pricePerKm ?? vehicle?.ratePerKm ?? 0));
    return Math.round(dist * rate);
  };

  const initFleetSelections = (distanceKm, existingPrices = null) => {
    const sel = {};
    const prices = {};
    fleet.forEach((v) => {
      const title = v.title || v.name || '';
      const matched = Array.isArray(existingPrices)
        ? existingPrices.find(
            (vp) => (vp.name || '').toLowerCase().trim() === title.toLowerCase().trim()
          )
        : null;
      if (existingPrices && existingPrices.length > 0) {
        sel[v.id] = Boolean(matched);
        prices[v.id] = matched ? Number(matched.price) : calcAutoPrice(distanceKm, v);
      } else {
        sel[v.id] = true;
        prices[v.id] = calcAutoPrice(distanceKm, v);
      }
    });
    setSelectedVehicles(sel);
    setCustomPrices(prices);
  };

  const openAdd = () => {
    const firstCity = cities[0]?.name || '';
    const defaultDist = 90;
    setForm({ ...INITIAL_ROUTE, city: firstCity, origin: firstCity, distanceKm: defaultDist });
    initFleetSelections(defaultDist, null);
    setModalError('');
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setModalError('');
    setForm(INITIAL_ROUTE);
  };

  const handleDistanceChange = (val) => {
    const dist = Number(val) || 0;
    setForm((p) => ({ ...p, distanceKm: dist }));
    const nextPrices = {};
    fleet.forEach((v) => {
      nextPrices[v.id] = calcAutoPrice(dist, v);
    });
    setCustomPrices(nextPrices);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.origin.trim() || !form.destination.trim()) {
      setModalError('Origin and destination are required.');
      return;
    }

    const vehiclePrices = fleet
      .filter((v) => selectedVehicles[v.id])
      .map((v) => ({
        type: v.type || v.category || 'Sedan',
        name: v.title || v.name || '',
        price: Number(customPrices[v.id] ?? calcAutoPrice(form.distanceKm, v)),
        imageUrl: v.imageUrl || '',
      }));

    if (vehiclePrices.length === 0) {
      setModalError('Please select at least one vehicle for this route.');
      return;
    }

    setSaving(true);
    setModalError('');
    try {
      const payload = {
        city: (form.city || form.origin).trim(),
        citySlug: toSlug(form.city || form.origin),
        origin: form.origin.trim(),
        destination: form.destination.trim(),
        slug: toSlug(`${form.origin}-to-${form.destination}-cab`),
        distanceKm: Number(form.distanceKm) || 0,
        estimatedDuration: form.estimatedDuration.trim(),
        description: form.description.trim(),
        vehiclePrices,
        isPopular: Boolean(form.isPopular),
        isActive: Boolean(form.isActive),
      };
      if (form.id) payload.id = form.id;
      await routeService.saveRoute(payload);
      setFeedback({ type: 'success', text: form.id ? 'Route updated.' : 'Route added.' });
      closeModal();
      load();
    } catch (err) {
      setModalError(err?.message || 'Failed to save route.');
    } finally {
      setSaving(false);
    }
  };

  const filteredRoutes = routes.filter((rt) => {
    const matchesCity =
      !cityFilter ||
      (rt.city || '').toLowerCase() === cityFilter.toLowerCase() ||
      (rt.citySlug || '').toLowerCase() === toSlug(cityFilter);
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      (rt.origin || '').toLowerCase().includes(q) ||
      (rt.destination || '').toLowerCase().includes(q) ||
      (rt.city || '').toLowerCase().includes(q) ||
      (rt.slug || '').toLowerCase().includes(q);
    return matchesCity && matchesSearch;
  });

  useEffect(() => {
    setRoutePage(1);
  }, [searchQuery, cityFilter]);

  return (
    <div
      className="space-y-6"
      style={{ fontFamily: "'Roboto Variable', 'Roboto', system-ui, sans-serif" }}
    >
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-[#0F2744]">Routes Manager</h2>
          <p className="mt-1 text-xs text-slate-500">
            Create slug-based routes with vehicle-wise prices (e.g. <strong>/routes/lucknow-to-kanpur-cab</strong>).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 sm:flex-nowrap">
          <div className="relative w-full sm:w-56">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search route or slug..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-10 w-full rounded-[10px] border border-slate-200 bg-white pl-9 pr-3 text-xs text-slate-800 outline-none transition focus:border-[#1B4978] focus:ring-2 focus:ring-[#1B4978]/15"
            />
          </div>

          <select
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
            className="h-10 w-full rounded-[10px] border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 outline-none transition focus:border-[#1B4978] focus:ring-2 focus:ring-[#1B4978]/15 sm:w-44"
          >
            <option value="">All Cities</option>
            {cities.map((c) => (
              <option key={c.id} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={openAdd}
            className="inline-flex h-10 shrink-0 items-center gap-2 rounded-[10px] bg-gradient-to-r from-[#0F2744] to-[#1B4978] px-5 text-xs font-bold text-white shadow-[0_6px_16px_rgba(15,39,68,0.22)] transition hover:brightness-110"
          >
            <Plus className="h-4 w-4" /> Add Route
          </button>
        </div>
      </div>

      {feedback.text && (
        <div className="flex items-center gap-2 rounded-[10px] border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
          <CheckCircle2 className="h-4 w-4" /> {feedback.text}
        </div>
      )}

      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 !m-0 flex items-center justify-center bg-[#0F2744]/65 p-4 backdrop-blur-[2px]"
          onClick={closeModal}
        >
          <div
            className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-[8px] border border-slate-200/80 bg-white shadow-[0_24px_60px_rgba(15,39,68,0.35)]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Fixed Navy Gradient Header */}
            <div className="flex shrink-0 items-center justify-between bg-gradient-to-r from-[#0F2744] to-[#1B4978] px-6 py-4 text-white">
              <div>
                <h3 className="text-lg font-extrabold tracking-tight">
                  {form.id ? 'Edit Route' : 'Add New Route'}
                </h3>
                <p className="text-[11px] text-slate-200">
                  Set city, distance &amp; pick which fleet vehicles to show with auto-calculated fares.
                </p>
              </div>
              <button
                type="button"
                onClick={closeModal}
                className="inline-flex h-8 w-8 items-center justify-center rounded-[10px] bg-white/10 text-white transition hover:bg-white/20"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
              {/* Scrollable Form Body */}
              <div className="no-scrollbar flex-1 space-y-4 overflow-y-auto p-6">
                {modalError && (
                  <div className="flex items-center gap-2 rounded-[10px] border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
                    <AlertCircle className="h-4 w-4 shrink-0" /> {modalError}
                  </div>
                )}

                <div className="grid gap-3.5 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                      City *
                    </label>
                    <select
                      value={form.city}
                      onChange={(e) => setForm((p) => ({ ...p, city: e.target.value, origin: p.origin || e.target.value }))}
                      className="input-field !rounded-[10px]"
                    >
                      <option value="">Select City</option>
                      {cities.map((c) => (
                        <option key={c.id} value={c.name}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                      From (Origin) *
                    </label>
                    <input
                      type="text"
                      placeholder="Lucknow"
                      value={form.origin}
                      onChange={(e) => setForm((p) => ({ ...p, origin: e.target.value }))}
                      className="input-field !rounded-[10px]"
                      required
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                      To (Destination) *
                    </label>
                    <input
                      type="text"
                      placeholder="Kanpur"
                      value={form.destination}
                      onChange={(e) => setForm((p) => ({ ...p, destination: e.target.value }))}
                      className="input-field !rounded-[10px]"
                      required
                    />
                  </div>
                </div>

                {form.origin && form.destination && (
                  <div className="flex items-center gap-2 rounded-[8px] border border-[#1B4978]/20 bg-[#EDF3FA] px-3.5 py-2 font-mono text-[11px] text-[#0F2744]">
                    <span className="font-sans text-[10px] font-bold uppercase text-[#1B4978]">
                      Slug URL:
                    </span>
                    <strong>/routes/{toSlug(`${form.origin}-to-${form.destination}-cab`)}</strong>
                  </div>
                )}

                <div className="grid gap-3.5 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                      Distance (km)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={form.distanceKm}
                      onChange={(e) => handleDistanceChange(e.target.value)}
                      className="input-field !rounded-[10px]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                      Duration
                    </label>
                    <input
                      type="text"
                      placeholder="2 hrs"
                      value={form.estimatedDuration}
                      onChange={(e) => setForm((p) => ({ ...p, estimatedDuration: e.target.value }))}
                      className="input-field !rounded-[10px]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                      Description
                    </label>
                    <input
                      type="text"
                      placeholder="Short route description..."
                      value={form.description}
                      onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                      className="input-field !rounded-[10px]"
                    />
                  </div>
                </div>

                <div>
                  <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                      Select Vehicles &amp; Final Price ({form.distanceKm || 0} km × ₹/km)
                    </label>
                    <span className="rounded bg-[#EDF3FA] px-2 py-0.5 text-[10px] font-bold text-[#1B4978]">
                      {fleet.filter((v) => selectedVehicles[v.id]).length} / {fleet.length} Selected
                    </span>
                  </div>

                  {fleet.length === 0 ? (
                    <p className="rounded-[10px] border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-xs text-slate-500">
                      No active vehicles found in Fleet. Add vehicles in <strong>/admin/vehicles</strong> first.
                    </p>
                  ) : (
                    <div className="grid gap-2.5 sm:grid-cols-2">
                      {fleet.map((v) => {
                        const isChecked = Boolean(selectedVehicles[v.id]);
                        const rate = Number(v.pricePerKm ?? v.ratePerKm ?? 0);
                        const autoPrice = calcAutoPrice(form.distanceKm, v);
                        const finalPrice = customPrices[v.id] ?? autoPrice;
                        return (
                          <div
                            key={v.id}
                            className={`flex items-center justify-between gap-2.5 rounded-[10px] border px-3 py-2.5 transition ${
                              isChecked
                                ? 'border-[#1B4978]/45 bg-[#EDF3FA]/60 shadow-[0_2px_8px_rgba(15,39,68,0.06)]'
                                : 'border-slate-200 bg-slate-50/70 opacity-65'
                            }`}
                          >
                            <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5">
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={(e) =>
                                  setSelectedVehicles((prev) => ({
                                    ...prev,
                                    [v.id]: e.target.checked,
                                  }))
                                }
                                className="h-4 w-4 shrink-0 rounded border-slate-300 text-[#0F2744]"
                              />
                              <img
                                src={v.imageUrl}
                                alt={v.title || v.name}
                                className="h-9 w-12 shrink-0 rounded bg-white object-contain"
                              />
                              <div className="min-w-0">
                                <p className="truncate text-xs font-bold text-[#0F2744]">
                                  {v.title || v.name}
                                </p>
                                <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
                                  <span className="rounded bg-[#0F2744] px-1.5 py-0.5 text-[9px] font-bold uppercase text-[#C8962E]">
                                    {v.type || v.category || 'Sedan'}
                                  </span>
                                  <span className="text-[10px] text-slate-500">
                                    ₹{rate}/km
                                  </span>
                                </div>
                              </div>
                            </label>

                            <div className="flex shrink-0 items-center gap-1">
                              <span className="text-xs font-bold text-slate-500">₹</span>
                              <input
                                type="number"
                                min={0}
                                disabled={!isChecked}
                                value={finalPrice}
                                onChange={(e) =>
                                  setCustomPrices((prev) => ({
                                    ...prev,
                                    [v.id]: Number(e.target.value),
                                  }))
                                }
                                className="h-8 w-20 rounded-[8px] border border-slate-200 bg-white px-2 text-xs font-extrabold text-[#0F2744] outline-none focus:border-[#1B4978] disabled:bg-slate-100"
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* Fixed Footer */}
              <div className="flex shrink-0 flex-wrap items-center justify-between gap-4 border-t border-slate-200 bg-slate-50 px-6 py-3.5">
                <div className="flex flex-wrap gap-5">
                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
                    <input
                      type="checkbox"
                      checked={Boolean(form.isPopular)}
                      onChange={(e) => setForm((p) => ({ ...p, isPopular: e.target.checked }))}
                      className="h-4 w-4 rounded"
                    />
                    Popular Route
                  </label>
                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
                    <input
                      type="checkbox"
                      checked={Boolean(form.isActive)}
                      onChange={(e) => setForm((p) => ({ ...p, isActive: e.target.checked }))}
                      className="h-4 w-4 rounded"
                    />
                    Active
                  </label>
                </div>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="rounded-[10px] border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-[10px] bg-gradient-to-r from-[#0F2744] to-[#1B4978] px-5 py-2 text-xs font-bold text-white shadow-[0_6px_16px_rgba(15,39,68,0.22)] transition hover:brightness-110 disabled:opacity-60"
                  >
                    {saving ? 'Saving...' : form.id ? 'Update Route' : 'Add Route'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {loading ? (
        <p className="text-sm text-slate-500">Loading routes...</p>
      ) : (
        <div className="overflow-hidden rounded-[10px] border border-slate-200/80 border-t-4 border-t-[#0F2744] bg-white shadow-[0_6px_22px_rgba(15,39,68,0.08)]">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="whitespace-nowrap px-4 py-3.5">Route</th>
                  <th className="whitespace-nowrap px-4 py-3.5">City</th>
                  <th className="whitespace-nowrap px-4 py-3.5">Slug URL</th>
                  <th className="whitespace-nowrap px-4 py-3.5">Distance</th>
                  <th className="whitespace-nowrap px-4 py-3.5">Sedan Fare</th>
                  <th className="whitespace-nowrap px-4 py-3.5 text-center">Popular</th>
                  <th className="whitespace-nowrap px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredRoutes.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-10 text-center text-slate-500">
                      No matching routes found.
                    </td>
                  </tr>
                ) : (
                  filteredRoutes
                    .slice((routePage - 1) * PAGE_SIZE, routePage * PAGE_SIZE)
                    .map((rt) => (
                  <tr key={rt.id} className="hover:bg-slate-50">
                    <td className="whitespace-nowrap px-4 py-3.5 font-semibold text-[#0F2744]">
                      <span className="inline-flex items-center gap-1.5">
                        <RouteIcon className="h-3.5 w-3.5 text-[#1B4978]" />
                        {rt.origin} → {rt.destination}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-slate-600">{rt.city}</td>
                    <td className="whitespace-nowrap px-4 py-3.5 font-mono text-[11px] text-[#1B4978]">
                      /routes/{rt.slug}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-slate-600">
                      {rt.distanceKm} km • {rt.estimatedDuration}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 font-bold text-[#0F2744]">
                      ₹{Number(rt.sedanFare || 0).toLocaleString('en-IN')}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-center">
                      <button
                        type="button"
                        onClick={async () => {
                          await routeService.saveRoute({
                            id: rt.id,
                            isPopular: !rt.isPopular,
                          });
                          load();
                        }}
                        title={
                          rt.isPopular
                            ? 'Shown on HomePage (click to remove)'
                            : 'Click to mark as Popular (show on HomePage)'
                        }
                        className={`inline-flex items-center gap-1 rounded-[10px] px-2.5 py-1 text-[10px] font-bold uppercase transition ${
                          rt.isPopular
                            ? 'bg-amber-100 text-amber-800 hover:bg-amber-200'
                            : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                        }`}
                      >
                        <Star
                          className={`h-3 w-3 ${rt.isPopular ? 'fill-amber-500 text-amber-500' : ''}`}
                        />
                        {rt.isPopular ? 'Popular' : 'Off'}
                      </button>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-right">
                      <div className="inline-flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => setViewRoute(rt)}
                          title="View route details"
                          aria-label="View route details"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-[10px] border border-slate-200 bg-slate-50 text-[#1B4978] transition hover:bg-[#EDF3FA]"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setForm({
                              id: rt.id,
                              city: rt.city,
                              origin: rt.origin,
                              destination: rt.destination,
                              distanceKm: rt.distanceKm,
                              estimatedDuration: rt.estimatedDuration,
                              description: rt.description,
                              vehiclePrices: rt.vehiclePrices || [],
                              isPopular: Boolean(rt.isPopular),
                              isActive: rt.isActive !== false,
                            });
                            initFleetSelections(rt.distanceKm, rt.vehiclePrices || []);
                            setIsModalOpen(true);
                          }}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-[10px] border border-slate-200 bg-slate-50 text-[#0F2744]"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => routeService.deleteRoute(rt.id).then(load)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-[10px] text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <div className="border-t border-slate-100 p-3">
            <Pagination
              currentPage={routePage}
              totalItems={filteredRoutes.length}
              pageSize={PAGE_SIZE}
              onPageChange={setRoutePage}
            />
          </div>
        </div>
      )}

      {/* View Route Details Modal */}
      {viewRoute && (
        <div
          className="fixed inset-0 z-50 !m-0 flex items-center justify-center bg-[#0F2744]/65 p-4 backdrop-blur-[2px]"
          onClick={() => setViewRoute(null)}
        >
          <div
            className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-[8px] border border-slate-200/80 bg-white shadow-[0_24px_60px_rgba(15,39,68,0.35)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex shrink-0 items-center justify-between bg-gradient-to-r from-[#0F2744] to-[#1B4978] px-6 py-4 text-white">
              <div>
                <h3 className="text-lg font-extrabold tracking-tight">
                  {viewRoute.origin} → {viewRoute.destination}
                </h3>
                <p className="mt-0.5 font-mono text-[11px] text-slate-200">
                  /routes/{viewRoute.slug}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setViewRoute(null)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-[10px] bg-white/10 text-white transition hover:bg-white/20"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="no-scrollbar flex-1 space-y-5 overflow-y-auto p-6">
              <div className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
                <div className="rounded-[8px] border border-slate-200/80 bg-slate-50 px-3 py-2.5">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    City
                  </p>
                  <p className="mt-1 font-bold text-[#0F2744]">{viewRoute.city}</p>
                </div>
                <div className="rounded-[8px] border border-slate-200/80 bg-slate-50 px-3 py-2.5">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Distance
                  </p>
                  <p className="mt-1 font-bold text-[#0F2744]">{viewRoute.distanceKm} km</p>
                </div>
                <div className="rounded-[8px] border border-slate-200/80 bg-slate-50 px-3 py-2.5">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Duration
                  </p>
                  <p className="mt-1 font-bold text-[#0F2744]">
                    {viewRoute.estimatedDuration || '—'}
                  </p>
                </div>
                <div className="rounded-[8px] border border-slate-200/80 bg-slate-50 px-3 py-2.5">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Status
                  </p>
                  <span
                    className={`mt-1 inline-block rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                      viewRoute.isActive !== false
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {viewRoute.isActive !== false ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </div>

              {viewRoute.description && (
                <div className="rounded-[8px] border border-slate-200/80 border-l-4 border-l-[#1B4978] bg-[#F8FAFC] p-4">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#1B4978]">
                    Description
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-700">
                    {viewRoute.description}
                  </p>
                </div>
              )}

              <div>
                <p className="mb-2.5 text-[11px] font-bold uppercase tracking-wider text-slate-600">
                  Vehicles &amp; Fixed Fares ({(viewRoute.vehiclePrices || []).length})
                </p>
                {(viewRoute.vehiclePrices || []).length === 0 ? (
                  <p className="text-xs text-slate-500">No vehicles assigned to this route.</p>
                ) : (
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {viewRoute.vehiclePrices.map((vp, idx) => {
                      const vpName = (vp.name || '').toLowerCase().trim();
                      const vpType = (vp.type || '').toLowerCase().trim();
                      const matched =
                        fleet.find(
                          (v) => (v.title || v.name || '').toLowerCase().trim() === vpName
                        ) ||
                        fleet.find((v) => {
                          const fn = (v.title || v.name || '').toLowerCase().trim();
                          return vpName && fn && (fn.includes(vpName) || vpName.includes(fn));
                        }) ||
                        fleet.find(
                          (v) =>
                            (v.type || v.category || '').toLowerCase().trim() === vpType ||
                            (vpType.includes('tempo') &&
                              (v.title || v.name || '').toLowerCase().includes('tempo'))
                        );
                      const imgSrc = vp.imageUrl || matched?.imageUrl || '';
                      return (
                        <div
                          key={`${vp.type}-${idx}`}
                          className="flex items-center justify-between gap-3 rounded-[8px] border border-slate-200 bg-slate-50 px-3.5 py-2.5"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            {imgSrc && (
                              <img
                                src={imgSrc}
                                alt={vp.name}
                                className="h-11 w-16 shrink-0 rounded-[10px] border border-slate-200 bg-white object-contain"
                              />
                            )}
                            <div className="min-w-0">
                              <p className="truncate text-xs font-bold text-[#0F2744]">{vp.name}</p>
                              <span className="mt-0.5 inline-block rounded bg-[#0F2744] px-1.5 py-0.5 text-[9px] font-bold uppercase text-[#C8962E]">
                                {vp.type}
                              </span>
                            </div>
                          </div>
                          <span className="shrink-0 text-sm font-extrabold text-[#1B4978]">
                            ₹{Number(vp.price || 0).toLocaleString('en-IN')}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            <div className="flex shrink-0 items-center justify-end gap-2.5 border-t border-slate-200 bg-slate-50 px-6 py-3.5">
              <button
                type="button"
                onClick={() => setViewRoute(null)}
                className="rounded-[10px] bg-[#0F2744] px-5 py-2 text-xs font-bold text-white transition hover:bg-[#1B4978]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
