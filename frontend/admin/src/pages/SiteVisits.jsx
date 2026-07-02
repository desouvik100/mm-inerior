import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';

// Dedicated axios instance pointing at /api (not /api/v1)
const svApi = axios.create({
  baseURL: (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1').replace('/api/v1', '/api'),
  timeout: 30000,
});
svApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

const fmtDate = (iso) =>
  iso
    ? new Date(iso).toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
    : '—';

const STATUS_COLORS = {
  Pending:   'bg-amber-500/10 text-amber-600 border-amber-500/20',
  Confirmed: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20',
  Cancelled: 'bg-red-500/10 text-red-500 border-red-500/20',
  Completed: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
};

const STATUS_OPTIONS = ['Pending', 'Confirmed', 'Cancelled', 'Completed'];

function Badge({ label, colorClass }) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] uppercase tracking-wider font-semibold border w-fit ${colorClass}`}
    >
      {label}
    </span>
  );
}

// Calendar SVG icon
const CalendarIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-5 h-5">
    <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
  </svg>
);

export default function SiteVisits() {
  const [visits, setVisits]       = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage]           = useState(1);
  const [selected, setSelected]   = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const LIMIT = 15;

  const fetchVisits = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = { page, limit: LIMIT };
      if (statusFilter !== 'all') params.status = statusFilter;
      const res = await svApi.get('/site-visits', { params });
      setVisits(res.data.data ?? []);
      setPagination(res.data.pagination ?? { total: 0, page: 1, pages: 1 });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load site visits.');
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter]);

  useEffect(() => { fetchVisits(); }, [fetchVisits]);
  useEffect(() => { setPage(1); }, [statusFilter]);

  const refreshVisit = (updated) => {
    setVisits((prev) => prev.map((v) => (v.id === updated.id ? updated : v)));
    setSelected(updated);
  };

  const handlePatch = async (visit, patch) => {
    setActionLoading(true);
    try {
      const res = await svApi.patch(`/site-visits/${visit.id || visit._id}`, patch);
      refreshVisit(res.data.data ?? res.data);
    } catch (err) {
      alert(err.response?.data?.message || 'Update failed.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async (visit) => {
    if (!window.confirm(`Delete site visit for ${visit.phone}?`)) return;
    setActionLoading(true);
    try {
      await svApi.delete(`/site-visits/${visit.id || visit._id}`);
      fetchVisits();
      if (selected?.id === visit.id) setSelected(null);
    } catch (err) {
      alert(err.response?.data?.message || 'Delete failed.');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-8 font-sans">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-2xl text-charcoal dark:text-warm-white font-bold flex items-center gap-2">
            <span className="text-soft-gold"><CalendarIcon /></span>
            Site Visit Requests
          </h1>
          <p className="text-[11px] text-stone-grey mt-0.5">
            Manage all scheduled and pending site visits
          </p>
        </div>
        <span className="text-[10px] text-stone-grey bg-black/5 dark:bg-warm-white/5 border border-gray-200 dark:border-warm-white/10 px-3 py-1 rounded-full">
          {pagination.total} total
        </span>
      </div>

      {/* Status Filter */}
      <div className="glass-card p-5 flex flex-wrap items-center gap-2">
        {['all', ...STATUS_OPTIONS].map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`px-3 py-1.5 rounded-xl text-[10px] uppercase tracking-widest border transition-all font-semibold ${
              statusFilter === s
                ? 'bg-soft-gold text-matte-black border-soft-gold shadow-[0_4px_10px_rgba(212,175,55,0.15)]'
                : 'bg-transparent text-stone-grey border-gray-200 dark:border-warm-white/10 hover:text-charcoal dark:hover:text-warm-white hover:bg-black/5 dark:hover:bg-warm-white/5'
            }`}
          >
            {s === 'all' ? 'All' : s}
          </button>
        ))}
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">

        {/* Table */}
        <div className={`glass-card p-6 flex flex-col gap-4 ${selected ? 'xl:col-span-8' : 'xl:col-span-12'}`}>
          {error && <p className="text-red-400 text-xs text-center py-4">{error}</p>}

          <div className="overflow-x-auto w-full">
            <table className="w-full text-left text-xs font-light text-stone-grey border-collapse">
              <thead>
                <tr className="border-b border-gray-200 dark:border-warm-white/10 text-[9px] uppercase tracking-widest font-semibold">
                  <th className="py-3 px-2">Phone</th>
                  <th className="py-3 px-2">Requested Date</th>
                  <th className="py-3 px-2">Status</th>
                  <th className="py-3 px-2">Assigned To</th>
                  <th className="py-3 px-2">Created</th>
                  <th className="py-3 px-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading && (
                  <tr><td colSpan={6} className="text-center py-12 text-stone-grey text-xs">Loading…</td></tr>
                )}
                {!loading && visits.length === 0 && (
                  <tr><td colSpan={6} className="text-center py-12 text-stone-grey font-light">No site visit requests found.</td></tr>
                )}
                {!loading && visits.map((visit) => (
                  <tr
                    key={visit.id || visit._id}
                    onClick={() => setSelected(visit)}
                    className={`border-b border-gray-200/50 dark:border-warm-white/5 hover:bg-black/5 dark:hover:bg-warm-white/5 transition-colors cursor-pointer ${
                      selected?.id === visit.id ? 'bg-black/5 dark:bg-warm-white/5' : ''
                    }`}
                  >
                    <td className="py-3 px-2 font-semibold text-charcoal dark:text-warm-white whitespace-nowrap">
                      {visit.phone}
                    </td>
                    <td className="py-3 px-2 whitespace-nowrap text-[10px]">
                      {fmtDate(visit.requestedDate)}
                    </td>
                    <td className="py-3 px-2">
                      <Badge
                        label={visit.status || 'Pending'}
                        colorClass={STATUS_COLORS[visit.status] || STATUS_COLORS.Pending}
                      />
                    </td>
                    <td className="py-3 px-2 text-[10px]">{visit.assignedTo || '—'}</td>
                    <td className="py-3 px-2 text-[10px] whitespace-nowrap">{fmtDate(visit.createdAt)}</td>
                    <td className="py-3 px-2 text-right" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => handleDelete(visit)}
                        disabled={actionLoading}
                        className="text-stone-grey hover:text-red-400 disabled:opacity-40 transition-colors"
                        title="Delete"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-3.5 h-3.5">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" />
                        </svg>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {!loading && pagination.pages > 1 && (
            <div className="flex items-center justify-between pt-4 border-t border-gray-200 dark:border-warm-white/10">
              <span className="text-[10px] text-stone-grey">
                Page {pagination.page} of {pagination.pages} · {pagination.total} total
              </span>
              <div className="flex gap-2">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="px-4 py-1.5 rounded-xl text-[10px] uppercase tracking-widest border border-gray-200 dark:border-warm-white/10 text-stone-grey hover:text-charcoal disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                >
                  Prev
                </button>
                <button
                  disabled={page >= pagination.pages}
                  onClick={() => setPage((p) => p + 1)}
                  className="px-4 py-1.5 rounded-xl text-[10px] uppercase tracking-widest border border-gray-200 dark:border-warm-white/10 text-stone-grey hover:text-charcoal disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Detail Panel */}
        {selected && (
          <div className="xl:col-span-4 glass-card p-6 flex flex-col gap-5 relative">
            <button
              onClick={() => setSelected(null)}
              className="absolute top-4 right-4 text-stone-grey hover:text-charcoal dark:hover:text-warm-white"
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            <h3 className="font-serif text-lg text-soft-gold border-b border-gray-200/60 dark:border-warm-white/10 pb-3 font-semibold">
              Visit Details
            </h3>

            <div className="flex flex-col gap-4 text-xs">
              <div>
                <span className="text-[10px] text-stone-grey uppercase tracking-widest block mb-0.5 font-semibold">Phone</span>
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold text-soft-gold">{selected.phone}</p>
                  <a
                    href={`https://wa.me/${selected.phone.replace(/\D/g, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-emerald-500 hover:text-emerald-400 text-[10px] underline"
                  >
                    Open WhatsApp
                  </a>
                </div>
              </div>

              <div>
                <span className="text-[10px] text-stone-grey uppercase tracking-widest block mb-1 font-semibold">Status</span>
                <select
                  value={selected.status || 'Pending'}
                  onChange={(e) => handlePatch(selected, { status: e.target.value })}
                  className="w-full bg-white dark:bg-matte-black border border-gray-200 dark:border-warm-white/10 rounded-lg px-2 py-1 text-[11px] text-charcoal dark:text-warm-white focus:outline-none focus:border-soft-gold/50 transition-all"
                >
                  {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>

              <div>
                <span className="text-[10px] text-stone-grey uppercase tracking-widest block mb-0.5 font-semibold">Requested Date</span>
                <p className="text-charcoal dark:text-warm-white">{fmtDate(selected.requestedDate)}</p>
              </div>

              {selected.notes && (
                <div>
                  <span className="text-[10px] text-stone-grey uppercase tracking-widest block mb-0.5 font-semibold">Notes</span>
                  <p className="text-charcoal dark:text-warm-white text-[11px] italic">"{selected.notes}"</p>
                </div>
              )}

              <div>
                <span className="text-[10px] text-stone-grey uppercase tracking-widest block mb-1 font-semibold">Assigned To</span>
                <input
                  type="text"
                  defaultValue={selected.assignedTo || ''}
                  key={selected.id || selected._id}
                  onBlur={(e) => {
                    const val = e.target.value.trim();
                    if (val !== (selected.assignedTo || '').trim()) {
                      handlePatch(selected, { assignedTo: val });
                    }
                  }}
                  placeholder="Unassigned"
                  className="w-full bg-white dark:bg-matte-black border border-gray-200 dark:border-warm-white/10 rounded-lg px-2 py-1 text-[11px] text-charcoal dark:text-warm-white focus:outline-none focus:border-soft-gold/50 transition-all"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="text-[10px] text-stone-grey uppercase tracking-widest block mb-0.5 font-semibold">Created</span>
                  <p className="text-charcoal dark:text-warm-white">{fmtDate(selected.createdAt)}</p>
                </div>
                <div>
                  <span className="text-[10px] text-stone-grey uppercase tracking-widest block mb-0.5 font-semibold">Updated</span>
                  <p className="text-charcoal dark:text-warm-white">{fmtDate(selected.updatedAt)}</p>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="pt-4 border-t border-gray-200 dark:border-warm-white/10 flex flex-col gap-2">
                <span className="text-[10px] text-stone-grey uppercase tracking-widest font-semibold">Quick Actions</span>
                <button
                  disabled={actionLoading || selected.status === 'Confirmed'}
                  onClick={() => handlePatch(selected, { status: 'Confirmed' })}
                  className="w-full py-2.5 rounded-xl text-[10px] uppercase tracking-widest font-semibold border border-emerald-500/40 text-emerald-600 hover:bg-emerald-500/10 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  ✓ Confirm Visit
                </button>
                <button
                  disabled={actionLoading || selected.status === 'Completed'}
                  onClick={() => handlePatch(selected, { status: 'Completed' })}
                  className="w-full py-2.5 rounded-xl text-[10px] uppercase tracking-widest font-semibold border border-blue-500/40 text-blue-500 hover:bg-blue-500/10 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  ✓ Mark Completed
                </button>
                <button
                  disabled={actionLoading || selected.status === 'Cancelled'}
                  onClick={() => handlePatch(selected, { status: 'Cancelled' })}
                  className="w-full py-2.5 rounded-xl text-[10px] uppercase tracking-widest font-semibold border border-red-500/40 text-red-500 hover:bg-red-500/10 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  ✗ Cancel Visit
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
