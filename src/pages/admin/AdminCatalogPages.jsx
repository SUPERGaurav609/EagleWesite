import { useState, useEffect } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { routeService } from '../../services/routeService';
import { packageService } from '../../services/packageService';
import { galleryService } from '../../services/galleryService';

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
  const [packages, setPackages] = useState([]);
  const [form, setForm] = useState({
    title: '',
    destination: '',
    duration: '4 Days / 3 Nights',
    pricePerPerson: 8999,
    startingPackagePrice: 16999,
    discountPercent: 10,
    imageUrl: 'https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=1000&q=80',
    imageAlt: 'EAGLE CABS tour package view',
    summary: '',
    highlights: ['Private AC Cab', 'All Tolls & State Taxes Included'],
    itinerary: [{ day: 1, title: 'Arrival & Sightseeing', description: 'Pickup and local tour.' }],
    inclusions: ['Private AC Vehicle', 'Driver Allowance'],
    exclusions: ['Monument Tickets'],
    isTrending: true,
  });

  const load = () => packageService.getPackages().then((r) => setPackages(r?.data || []));
  useEffect(() => { load(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    await packageService.savePackage(form);
    setForm((p) => ({ ...p, title: '', destination: '', summary: '' }));
    load();
  };

  return (
    <div className="space-y-6">
      <h2 className="font-display text-xl font-extrabold text-[#0F2744]">Tour Package Manager</h2>
      <form onSubmit={handleAdd} className="card-surface grid gap-3 p-5 sm:grid-cols-3">
        <input type="text" placeholder="Package Title *" value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} className="input-field" required />
        <input type="text" placeholder="Destinations *" value={form.destination} onChange={(e) => setForm((p) => ({ ...p, destination: e.target.value }))} className="input-field" required />
        <input type="text" placeholder="Duration (e.g. 5 Days / 4 Nights)" value={form.duration} onChange={(e) => setForm((p) => ({ ...p, duration: e.target.value }))} className="input-field" />
        <input type="number" placeholder="Starting Package ₹" value={form.startingPackagePrice} onChange={(e) => setForm((p) => ({ ...p, startingPackagePrice: Number(e.target.value) }))} className="input-field" />
        <input type="text" placeholder="Image URL" value={form.imageUrl} onChange={(e) => setForm((p) => ({ ...p, imageUrl: e.target.value }))} className="input-field" />
        <input type="text" placeholder="Image Alt Text *" value={form.imageAlt} onChange={(e) => setForm((p) => ({ ...p, imageAlt: e.target.value }))} className="input-field" required />
        <input type="text" placeholder="Summary *" value={form.summary} onChange={(e) => setForm((p) => ({ ...p, summary: e.target.value }))} className="input-field sm:col-span-2" required />
        <button type="submit" className="btn-gold justify-center font-bold"><Plus className="h-4 w-4" /> Add Package</button>
      </form>

      <div className="grid gap-4 md:grid-cols-2">
        {packages.map((p) => (
          <div key={p.id} className="card-surface flex items-center justify-between gap-4 p-4">
            <div className="flex items-center gap-3">
              <img src={p.imageUrl} alt={p.imageAlt} className="h-16 w-20 rounded-xl object-cover" />
              <div>
                <h3 className="font-display text-sm font-bold text-[#0F2744]">{p.title}</h3>
                <p className="text-xs text-slate-500">{p.duration} • ₹{p.startingPackagePrice.toLocaleString('en-IN')}</p>
              </div>
            </div>
            <button type="button" onClick={() => packageService.deletePackage(p.id).then(load)} className="text-rose-600 hover:bg-rose-50 rounded-lg p-2">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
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
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({ title: '', category: 'Fleet', imageUrl: '', imageAlt: '', caption: '' });

  const load = () => galleryService.getGallery().then((r) => setItems(r?.data || []));
  useEffect(() => { load(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    await galleryService.saveGalleryItem(form);
    setForm({ title: '', category: 'Fleet', imageUrl: '', imageAlt: '', caption: '' });
    load();
  };

  return (
    <div className="space-y-6">
      <h2 className="font-display text-xl font-extrabold text-[#0F2744]">Gallery Manager</h2>
      <form onSubmit={handleAdd} className="card-surface grid gap-3 p-5 sm:grid-cols-3">
        <input type="text" placeholder="Title *" value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} className="input-field" required />
        <select value={form.category} onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))} className="input-field">
          <option value="Fleet">Fleet</option>
          <option value="Tours">Tours</option>
          <option value="Events">Events</option>
          <option value="Chauffeurs">Chauffeurs</option>
        </select>
        <input type="text" placeholder="Image URL *" value={form.imageUrl} onChange={(e) => setForm((p) => ({ ...p, imageUrl: e.target.value }))} className="input-field" required />
        <input type="text" placeholder="Image Alt Text *" value={form.imageAlt} onChange={(e) => setForm((p) => ({ ...p, imageAlt: e.target.value }))} className="input-field" required />
        <input type="text" placeholder="Caption" value={form.caption} onChange={(e) => setForm((p) => ({ ...p, caption: e.target.value }))} className="input-field" />
        <button type="submit" className="btn-gold justify-center font-bold"><Plus className="h-4 w-4" /> Add Photo</button>
      </form>
      <div className="grid gap-4 sm:grid-cols-3">
        {items.map((g) => (
          <div key={g.id} className="card-surface overflow-hidden">
            <img src={g.imageUrl} alt={g.imageAlt} className="h-40 w-full object-cover" />
            <div className="flex items-center justify-between p-3">
              <div>
                <p className="text-xs font-bold text-[#0F2744]">{g.title}</p>
                <p className="text-[11px] text-slate-500">{g.category}</p>
              </div>
              <button type="button" onClick={() => galleryService.deleteGalleryItem(g.id).then(load)} className="text-rose-600 p-1"><Trash2 className="h-4 w-4" /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
