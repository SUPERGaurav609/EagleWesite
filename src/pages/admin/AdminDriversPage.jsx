import { useState, useEffect } from 'react';
import { Eye, Trash2, X, CarFront } from 'lucide-react';
import { driverService } from '../../services/driverService';
import Pagination from '../../components/admin/Pagination';

const PAGE_SIZE = 10;

const STATUS_BADGE = {
  pending: 'bg-amber-100 text-amber-800',
  approved: 'bg-emerald-100 text-emerald-800',
  rejected: 'bg-rose-100 text-rose-700',
};

export default function AdminDriversPage() {
  const [applications, setApplications] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [viewApp, setViewApp] = useState(null);

  const load = () => {
    setLoading(true);
    driverService
      .getApplications(statusFilter)
      .then((r) => setApplications(r?.data || []))
      .catch(() => setApplications([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    setPage(1);
    load();
  }, [statusFilter]);

  useEffect(() => {
    if (!viewApp) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setViewApp(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [viewApp]);

  const handleStatusChange = async (id, status) => {
    await driverService.updateApplicationStatus(id, status);
    if (viewApp?.id === id) setViewApp((p) => ({ ...p, status }));
    load();
  };

  const handleDelete = async (id) => {
    await driverService.deleteApplication(id);
    if (viewApp?.id === id) setViewApp(null);
    load();
  };

  return (
    <div
      className="space-y-5"
      style={{ fontFamily: "'Roboto Variable', 'Roboto', system-ui, sans-serif" }}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-[#0F2744]">
            Driver Applications
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Review Partner / Driver applications with mandatory driver &amp; vehicle photos.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {['all', 'pending', 'approved', 'rejected'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-[10px] px-3.5 py-1.5 text-xs font-bold uppercase transition ${
                statusFilter === st
                  ? 'bg-[#0F2744] text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:border-[#1B4978]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <p className="text-sm text-slate-500">Loading applications...</p>
      ) : applications.length === 0 ? (
        <div className="rounded-[10px] border border-slate-200 bg-white p-12 text-center shadow-[0_6px_22px_rgba(15,39,68,0.06)]">
          <CarFront className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-3 text-sm font-semibold text-slate-500">
            No driver applications found.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-[10px] border border-slate-200/80 border-t-4 border-t-[#0F2744] bg-white shadow-[0_6px_22px_rgba(15,39,68,0.08)]">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="whitespace-nowrap px-4 py-3.5">Driver</th>
                  <th className="whitespace-nowrap px-4 py-3.5">Mobile</th>
                  <th className="whitespace-nowrap px-4 py-3.5">City</th>
                  <th className="whitespace-nowrap px-4 py-3.5">Vehicle</th>
                  <th className="whitespace-nowrap px-4 py-3.5">Exp</th>
                  <th className="whitespace-nowrap px-4 py-3.5">Status</th>
                  <th className="whitespace-nowrap px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {applications
                  .slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
                  .map((app) => (
                  <tr key={app.id} className="transition hover:bg-slate-50">
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <img
                          src={app.driverImage}
                          alt={app.name}
                          className="h-9 w-9 shrink-0 rounded-full border border-slate-200 object-cover"
                        />
                        <span className="font-semibold text-[#0F2744]">{app.name}</span>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 font-medium text-slate-700">
                      {app.mobile}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-slate-600">{app.city}</td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-slate-600">
                      {app.vehicleModel || '-'}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-slate-600">
                      {app.experienceYears} yrs
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <select
                        value={app.status}
                        onChange={(e) => handleStatusChange(app.id, e.target.value)}
                        className={`h-8 rounded-[8px] border border-slate-200 px-2.5 text-[10px] font-bold uppercase outline-none ${STATUS_BADGE[app.status] || 'bg-white'}`}
                      >
                        <option value="pending">Pending</option>
                        <option value="approved">Approved</option>
                        <option value="rejected">Rejected</option>
                      </select>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setViewApp(app)}
                          title="View application details"
                          aria-label="View application details"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-[10px] border border-slate-200 bg-slate-50 text-[#1B4978] transition hover:bg-[#EDF3FA]"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(app.id)}
                          title="Delete application"
                          aria-label="Delete application"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-[10px] text-rose-600 transition hover:bg-rose-50"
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
              totalItems={applications.length}
              pageSize={PAGE_SIZE}
              onPageChange={setPage}
            />
          </div>
        </div>
      )}

      {/* View Driver Application Modal with Driver & Vehicle Photos */}
      {viewApp && (
        <div
          className="fixed inset-0 z-50 !m-0 flex items-center justify-center bg-[#0F2744]/65 p-4 backdrop-blur-[2px]"
          onClick={() => setViewApp(null)}
        >
          <div
            className="no-scrollbar relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[8px] border border-slate-200/60 bg-white shadow-[0_24px_60px_rgba(15,39,68,0.35)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 bg-gradient-to-r from-[#0F2744] to-[#1B4978] px-6 py-5 text-white">
              <div>
                <h3 className="text-lg font-extrabold">{viewApp.name}</h3>
                <p className="mt-0.5 text-xs text-slate-200">
                  {viewApp.mobile} • {viewApp.city}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setViewApp(null)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-[10px] bg-white/10 text-white hover:bg-white/20"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-5 p-6">
              {/* Both Mandatory Photos Side-by-Side */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-[8px] border border-slate-200 bg-slate-50 p-3">
                  <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Driver Photo
                  </p>
                  <img
                    src={viewApp.driverImage}
                    alt={`${viewApp.name} driver photo`}
                    className="h-48 w-full rounded-[10px] bg-white object-contain"
                  />
                </div>
                <div className="rounded-[8px] border border-slate-200 bg-slate-50 p-3">
                  <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Vehicle Photo
                  </p>
                  <img
                    src={viewApp.vehicleImage}
                    alt={`${viewApp.vehicleModel || 'Vehicle'} photo`}
                    className="h-48 w-full rounded-[10px] bg-white object-contain"
                  />
                </div>
              </div>

              <div className="grid gap-3 text-xs sm:grid-cols-2">
                {[
                  ['Status', (viewApp.status || 'pending').toUpperCase()],
                  ['Vehicle Model', viewApp.vehicleModel || '—'],
                  ['Commercial DL No.', viewApp.licenseNumber || '—'],
                  ['Experience', `${viewApp.experienceYears || 0} years`],
                  viewApp.email ? ['Email', viewApp.email] : null,
                  viewApp.createdAt
                    ? ['Submitted On', new Date(viewApp.createdAt).toLocaleString('en-IN')]
                    : null,
                ]
                  .filter(Boolean)
                  .map(([label, value]) => (
                    <div
                      key={label}
                      className="rounded-[8px] border border-slate-200/80 bg-slate-50 px-3.5 py-2.5"
                    >
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        {label}
                      </p>
                      <p className="mt-1 font-semibold text-[#0F2744]">{value}</p>
                    </div>
                  ))}
              </div>

              <div className="rounded-[8px] border border-slate-200/80 border-l-4 border-l-[#1B4978] bg-[#F8FAFC] p-4">
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#1B4978]">
                  Permit Type / Availability
                </p>
                <p className="mt-1.5 whitespace-pre-wrap text-xs leading-relaxed text-slate-700">
                  {viewApp.message}
                </p>
              </div>

              <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
                <a
                  href={`tel:${viewApp.mobile}`}
                  className="rounded-[10px] border border-[#1B4978]/30 bg-[#EDF3FA] px-4 py-2 text-xs font-bold text-[#0F2744] hover:bg-[#1B4978] hover:text-white"
                >
                  Call Driver
                </a>
                <button
                  type="button"
                  onClick={() => setViewApp(null)}
                  className="rounded-[10px] bg-[#0F2744] px-5 py-2 text-xs font-bold text-white hover:bg-[#1B4978]"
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
