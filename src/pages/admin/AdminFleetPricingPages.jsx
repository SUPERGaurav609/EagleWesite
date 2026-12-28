import { useState, useEffect } from 'react';
import { Plus, Trash2, Save } from 'lucide-react';
import { fleetService } from '../../services/fleetService';
import { VEHICLE_CATEGORIES } from '../../constants/schemas';

export function AdminVehiclesPage() {
  const [fleet, setFleet] = useState([]);
  const [form, setForm] = useState({
    name: '',
    category: 'SEDAN',
    seats: 4,
    luggageCapacity: 3,
    fuelType: 'Petrol',
    transmission: 'Manual',
    ac: true,
    ratePerKm: 12,
    baseFare: 1500,
    driverAllowancePerDay: 300,
    local8Hr80KmRate: 1800,
    imageUrl: 'https://images.unsplash.com/photo-1549317661-bd82c8be136a?auto=format&fit=crop&w=900&q=80',
    imageAlt: 'EAGLE CABS vehicle photo',
    description: '',
    features: ['GPS Tracked', 'AC Cabin'],
  });

  const load = () => fleetService.getFleet().then((r) => setFleet(r?.data || []));
  useEffect(() => { load(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    await fleetService.saveVehicle(form);
    setForm((p) => ({ ...p, name: '', description: '' }));
    load();
  };

  const handleDelete = async (id) => {
    await fleetService.deleteVehicle(id);
    load();
  };

  return (
    <div className="space-y-6">
      <h2 className="font-display text-xl font-extrabold text-[#0F2744]">Cab / Vehicle Management</h2>
      <form onSubmit={handleCreate} className="card-surface grid gap-3 p-5 sm:grid-cols-4">
        <input
          type="text"
          placeholder="Vehicle Name *"
          value={form.name}
          onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
          className="input-field"
          required
        />
        <select
          value={form.category}
          onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
          className="input-field"
        >
          {VEHICLE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <input
          type="number"
          placeholder="Seats"
          value={form.seats}
          onChange={(e) => setForm((p) => ({ ...p, seats: Number(e.target.value) }))}
          className="input-field"
        />
        <input
          type="number"
          placeholder="Rate/km (₹)"
          value={form.ratePerKm}
          onChange={(e) => setForm((p) => ({ ...p, ratePerKm: Number(e.target.value) }))}
          className="input-field"
        />
        <input
          type="text"
          placeholder="Image URL"
          value={form.imageUrl}
          onChange={(e) => setForm((p) => ({ ...p, imageUrl: e.target.value }))}
          className="input-field sm:col-span-2"
        />
        <input
          type="text"
          placeholder="Image Alt Text *"
          value={form.imageAlt}
          onChange={(e) => setForm((p) => ({ ...p, imageAlt: e.target.value }))}
          className="input-field sm:col-span-2"
          required
        />
        <input
          type="text"
          placeholder="Short description"
          value={form.description}
          onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
          className="input-field sm:col-span-3"
        />
        <button type="submit" className="btn-gold justify-center font-bold">
          <Plus className="h-4 w-4" /> Add Vehicle
        </button>
      </form>

      <div className="card-surface overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 text-slate-500">
            <tr>
              <th className="px-4 py-3">Vehicle</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Seats</th>
              <th className="px-4 py-3">Rate/km</th>
              <th className="px-4 py-3">8Hr/80Km</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {fleet.map((v) => (
              <tr key={v.id}>
                <td className="px-4 py-3 font-bold text-[#0F2744]">{v.name}</td>
                <td className="px-4 py-3">{v.category}</td>
                <td className="px-4 py-3">{v.seats}</td>
                <td className="px-4 py-3">₹{v.ratePerKm}/km</td>
                <td className="px-4 py-3">₹{v.local8Hr80KmRate}</td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleDelete(v.id)}
                    className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Delete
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
