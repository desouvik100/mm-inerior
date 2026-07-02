import React, { useState, useEffect, useRef, useCallback } from 'react';
import api from '../lib/axios';
import { X, MapPin } from '../components/Icons';

// ── helpers ──────────────────────────────────────────────────────────────────

const STATUS_OPTIONS = ['new', 'in-progress', 'completed', 'cancelled'];

const statusStyle = (status) => {
  switch (status) {
    case 'new':         return 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20';
    case 'in-progress': return 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20';
    case 'completed':   return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20';
    default:            return 'bg-stone-500/10 text-stone-600 dark:text-stone-400 border-stone-500/20';
  }
};

const fmtDate = (iso) =>
  iso ? new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

// ── component ─────────────────────────────────────────────────────────────────

export default function Leads() {
  // ── list state ──
  const [leads, setLeads]               = useState([]);
  const [pagination, setPagination]     = useState({ total: 0, page: 1, pages: 1 });
  const [loading, setLoading]           = useState(false);
  const [error, setError]               = useState(null);

  // ── filter / search state ──
  const [search, setSearch]             = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage]                 = useState(1);
  const LIMIT = 15;

  // ── detail panel state ──
  const [selectedLead, setSelectedLead]   = useState(null);
  const [panelStatus, setPanelStatus]     = useState('');
  const [updating, setUpdating]           = useState(false);

  // ── delete state ──
  const [deletingId, setDeletingId] = useState(null);

  // ── debounce search ──────────────────────────────────────────────────────
  const debounceRef = useRef(null);
  useEffect(() => {
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1); // reset to page 1 on new search
    }, 300);
    return () => clearTimeout(debounceRef.current);
  }, [search]);

  // ── fetch leads ──────────────────────────────────────────────────────────
  const fetchLeads = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = { page, limit: LIMIT };
      if (statusFilter !== 'all') params.status = statusFilter;
      if (debouncedSearch.trim()) params.search = debouncedSearch.trim();

      const res = await api.get('/leads', { params });
      setLeads(res.data.data);
      setPagination(res.data.pagination);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load leads.');
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter, debouncedSearch]);

  useEffect(() => { fetchLeads(); }, [fetchLeads]);

  // reset page when filter changes
  useEffect(() => { setPage(1); }, [statusFilter]);

  // ── open detail panel ────────────────────────────────────────────────────
  const openPanel = (lead) => {
    setSelectedLead(lead);
    setPanelStatus(lead.status);
  };

  const closePanel = () => {
    setSelectedLead(null);
  };

  // ── status update ────────────────────────────────────────────────────────
  const handleSaveStatus = async () => {
    if (!selectedLead || panelStatus === selectedLead.status) return;
    setUpdating(true);
    try {
      const res = await api.patch(`/leads/${selectedLead._id}`, { status: panelStatus });
      const updated = res.data;
      setLeads((prev) => prev.map((l) => (l._id === updated._id ? updated : l)));
      setSelectedLead(updated);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update status.');
    } finally {
      setUpdating(false);
    }
  };

  // ── delete ───────────────────────────────────────────────────────────────
  const handleDelete = async (id) => {
    if (!window.confirm('Delete this lead?')) return;
    setDeletingId(id);
    try {
      await api.delete(`/leads/${id}`);
      setLeads((prev) => prev.filter((l) => l._id !== id));
      setPagination((prev) => ({ ...prev, total: prev.total - 1 }));
      if (selectedLead?._id === id) closePanel();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete lead.');
    } finally {
      setDeletingId(null);
    }
  };

  // ── CSV export ───────────────────────────────────────────────────────────
  const handleExportCSV = async () => {
    try {
      const params = { limit: 9999 };
      if (statusFilter !== 'all') params.status = statusFilter;
      if (debouncedSearch.trim()) params.search = debouncedSearch.trim();

      const res = await api.get('/leads', { params });
      const rows = res.data.data;

      const headers = ['Name', 'Phone', 'Email', 'Service Type', 'Budget', 'Status', 'Created Date'];
      const lines = [
        headers.join(','),
        ...rows.map((l) =>
          [
            `"${(l.name || '').replace(/"/g, '""')}"`,
            `"${(l.phone || '').replace(/"/g, '""')}"`,
            `"${(l.email || '').replace(/"/g, '""')}"`,
            `"${(l.serviceType || l.type || '').replace(/"/g, '""')}"`,
            `"${(l.budget || '').replace(/"/g, '""')}"`,
            `"${(l.status || '').replace(/"/g, '""')}"`,
            `"${fmtDate(l.createdAt)}"`,
          ].join(',')
        ),
      ];

      const csvContent = lines.join('\n');
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `leads-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to export CSV.');
    }
  };

  // ── render ───────────────────────────────────────────────────────────────
  return (
    <div className="flex flex-col gap-8 font-sans">

      {/* ── Filters Bar ── */}
      <div className="glass-card p-6 flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Search */}
        <div className="w-full md:w-96">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, phone, email…"
            className="w-full bg-white dark:bg-matte-black border border-gray-200 dark:border-warm-white/10 rounded-xl px-4 py-2.5 text-xs text-charcoal dark:text-warm-white focus:outline-none focus:border-soft-gold/50 transition-all duration-300"
          />
        </div>

        {/* Status filters + Export */}
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          {['all', ...STATUS_OPTIONS].map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-4 py-2 rounded-xl text-[10px] uppercase tracking-widest border transition-all duration-300 font-semibold ${
                statusFilter === s
                  ? 'bg-soft-gold text-matte-black border-soft-gold shadow-[0_4px_10px_rgba(212,175,55,0.15)]'
                  : 'bg-transparent text-stone-grey border-gray-200 dark:border-warm-white/10 hover:text-charcoal dark:hover:text-warm-white hover:bg-black/5 dark:hover:bg-warm-white/5'
              }`}
            >
              {s === 'all' ? 'All' : s.replace('-', ' ')}
            </button>
          ))}

          <button
            onClick={handleExportCSV}
            className="ml-2 px-4 py-2 rounded-xl text-[10px] uppercase tracking-widest border border-soft-gold/40 text-soft-gold hover:bg-soft-gold/10 transition-all duration-300 font-semibold"
          >
            Export CSV
          </button>
        </div>
      </div>

      {/* ── Main Grid ── */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">

        {/* ── Table Card ── */}
        <div className={`glass-card p-8 flex flex-col gap-6 ${selectedLead ? 'xl:col-span-8' : 'xl:col-span-12'}`}>

          {error && (
            <p className="text-red-400 text-xs text-center py-4">{error}</p>
          )}

          <div className="overflow-x-auto w-full">
            <table className="w-full text-left text-xs font-light text-stone-grey border-collapse">
              <thead>
                <tr className="border-b border-gray-200 dark:border-warm-white/10 text-stone-grey uppercase tracking-widest text-[9px] font-semibold">
                  <th className="py-4 px-2">Name</th>
                  <th className="py-4 px-2">Phone</th>
                  <th className="py-4 px-2">Email</th>
                  <th className="py-4 px-2">Service Type</th>
                  <th className="py-4 px-2">Budget</th>
                  <th className="py-4 px-2">Status</th>
                  <th className="py-4 px-2">Created</th>
                  <th className="py-4 px-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading && (
                  <tr>
                    <td colSpan={8} className="text-center py-12 text-stone-grey text-xs">
                      Loading…
                    </td>
                  </tr>
                )}

                {!loading && leads.length === 0 && (
                  <tr>
                    <td colSpan={8} className="text-center py-12 text-stone-grey font-light">
                      No leads match the current filter.
                    </td>
                  </tr>
                )}

                {!loading && leads.map((lead) => (
                  <tr
                    key={lead._id}
                    onClick={() => openPanel(lead)}
                    className={`border-b border-gray-200/50 dark:border-warm-white/5 hover:bg-black/5 dark:hover:bg-warm-white/5 transition-colors cursor-pointer ${
                      selectedLead?._id === lead._id ? 'bg-black/5 dark:bg-warm-white/5' : ''
                    }`}
                  >
                    {/* Name */}
                    <td className="py-4 px-2 font-semibold text-charcoal dark:text-warm-white whitespace-nowrap">
                      {lead.name}
                    </td>

                    {/* Phone + WhatsApp icon */}
                    <td className="py-4 px-2 whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <span>{lead.phone}</span>
                        <a
                          href={`https://wa.me/${lead.phone.replace(/\D/g, '')}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="text-emerald-400 hover:text-emerald-300 transition-colors"
                          title="Open in WhatsApp"
                        >
                          {/* WhatsApp SVG icon */}
                          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5">
                            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                          </svg>
                        </a>
                      </div>
                    </td>

                    {/* Email */}
                    <td className="py-4 px-2 max-w-[160px] truncate">
                      {lead.email || '—'}
                    </td>

                    {/* Service Type */}
                    <td className="py-4 px-2">
                      <span className="px-2 py-0.5 rounded bg-black/5 dark:bg-warm-white/5 text-[9px] uppercase tracking-wider text-charcoal dark:text-warm-white font-medium">
                        {(lead.serviceType || lead.type || '—').replace('-', ' ')}
                      </span>
                    </td>

                    {/* Budget */}
                    <td className="py-4 px-2 text-[10px] text-stone-grey">
                      {lead.budget || '—'}
                    </td>

                    {/* Status */}
                    <td className="py-4 px-2">
                      <span className={`px-2.5 py-0.5 rounded-full text-[9px] uppercase tracking-wider font-semibold border ${statusStyle(lead.status)}`}>
                        {lead.status}
                      </span>
                    </td>

                    {/* Created Date */}
                    <td className="py-4 px-2 text-[10px] whitespace-nowrap">
                      {fmtDate(lead.createdAt)}
                    </td>

                    {/* Actions */}
                    <td className="py-4 px-2 text-right" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => handleDelete(lead._id)}
                        disabled={deletingId === lead._id}
                        className="text-stone-grey hover:text-red-400 disabled:opacity-40 transition-colors"
                        title="Delete lead"
                      >
                        {/* Trash icon */}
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

          {/* ── Pagination ── */}
          {!loading && pagination.pages > 1 && (
            <div className="flex items-center justify-between pt-4 border-t border-gray-200 dark:border-warm-white/10">
              <span className="text-[10px] text-stone-grey">
                Page {pagination.page} of {pagination.pages} &nbsp;·&nbsp; {pagination.total} total
              </span>
              <div className="flex gap-2">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="px-4 py-1.5 rounded-xl text-[10px] uppercase tracking-widest border border-gray-200 dark:border-warm-white/10 text-stone-grey hover:text-charcoal dark:hover:text-warm-white hover:bg-black/5 dark:hover:bg-warm-white/5 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                >
                  Prev
                </button>
                <button
                  disabled={page >= pagination.pages}
                  onClick={() => setPage((p) => p + 1)}
                  className="px-4 py-1.5 rounded-xl text-[10px] uppercase tracking-widest border border-gray-200 dark:border-warm-white/10 text-stone-grey hover:text-charcoal dark:hover:text-warm-white hover:bg-black/5 dark:hover:bg-warm-white/5 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>

        {/* ── Detail Panel ── */}
        {selectedLead && (
          <div className="xl:col-span-4 glass-card p-6 border-gray-200/50 dark:border-warm-white/10 flex flex-col gap-6 relative animate-fadeIn">
            {/* Close */}
            <button
              onClick={closePanel}
              className="absolute top-4 right-4 text-stone-grey hover:text-charcoal dark:hover:text-warm-white"
              aria-label="Close details"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="font-serif text-lg text-soft-gold border-b border-gray-200/60 dark:border-warm-white/10 pb-3 font-semibold">
              Lead Details
            </h3>

            <div className="flex flex-col gap-4 font-sans text-xs">
              {/* Name */}
              <div>
                <span className="text-[10px] text-stone-grey uppercase tracking-widest block mb-0.5 font-semibold">Client Name</span>
                <p className="text-sm font-semibold text-charcoal dark:text-warm-white">{selectedLead.name}</p>
              </div>

              {/* Phone + Email */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-[10px] text-stone-grey uppercase tracking-widest block mb-0.5 font-semibold">Phone</span>
                  <div className="flex items-center gap-1.5">
                    <a href={`tel:${selectedLead.phone}`} className="text-sm font-semibold text-soft-gold hover:underline">
                      {selectedLead.phone}
                    </a>
                    <a
                      href={`https://wa.me/${selectedLead.phone.replace(/\D/g, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-emerald-500 hover:text-emerald-400"
                      title="WhatsApp"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5">
                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                      </svg>
                    </a>
                  </div>
                </div>
                {selectedLead.email && (
                  <div>
                    <span className="text-[10px] text-stone-grey uppercase tracking-widest block mb-0.5 font-semibold">Email</span>
                    <a href={`mailto:${selectedLead.email}`} className="text-sm font-semibold text-soft-gold hover:underline truncate block">
                      {selectedLead.email}
                    </a>
                  </div>
                )}
              </div>

              {/* Location */}
              {selectedLead.location && (
                <div>
                  <span className="text-[10px] text-stone-grey uppercase tracking-widest block mb-1 font-semibold">Location</span>
                  <p className="text-charcoal dark:text-warm-white font-medium flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-soft-gold" />
                    {selectedLead.location}
                  </p>
                </div>
              )}

              {/* Service Type + Budget */}
              {(selectedLead.serviceType || selectedLead.type) && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-[10px] text-stone-grey uppercase tracking-widest block mb-0.5 font-semibold">Service Type</span>
                    <p className="text-charcoal dark:text-warm-white font-medium uppercase tracking-wider text-[10px]">
                      {(selectedLead.serviceType || selectedLead.type).replace('-', ' ')}
                    </p>
                  </div>
                  {selectedLead.budget && (
                    <div>
                      <span className="text-[10px] text-stone-grey uppercase tracking-widest block mb-0.5 font-semibold">Budget</span>
                      <p className="text-charcoal dark:text-warm-white font-medium">{selectedLead.budget}</p>
                    </div>
                  )}
                </div>
              )}

              {/* Description */}
              <div>
                <span className="text-[10px] text-stone-grey uppercase tracking-widest block mb-1 font-semibold">Requirements</span>
                <p className="text-stone-grey text-xs leading-relaxed bg-black/5 dark:bg-matte-black/50 p-4 rounded-xl border border-gray-200/50 dark:border-warm-white/5 whitespace-pre-wrap">
                  {selectedLead.description || 'No details specified.'}
                </p>
              </div>

              {/* Created date */}
              <div>
                <span className="text-[10px] text-stone-grey uppercase tracking-widest block mb-0.5 font-semibold">Received</span>
                <p className="text-charcoal dark:text-warm-white text-xs">{fmtDate(selectedLead.createdAt)}</p>
              </div>

              {/* Status update */}
              <div className="pt-4 border-t border-gray-200 dark:border-warm-white/10">
                <span className="text-[10px] text-stone-grey uppercase tracking-widest block mb-3 font-semibold">Update Status</span>
                <select
                  value={panelStatus}
                  onChange={(e) => setPanelStatus(e.target.value)}
                  className="w-full bg-white dark:bg-matte-black border border-gray-200 dark:border-warm-white/10 rounded-xl px-3 py-2 text-xs text-charcoal dark:text-warm-white focus:outline-none focus:border-soft-gold/50 mb-3"
                >
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s}>{s.replace('-', ' ')}</option>
                  ))}
                </select>
                <button
                  disabled={updating || panelStatus === selectedLead.status}
                  onClick={handleSaveStatus}
                  className="w-full py-2.5 rounded-xl text-[10px] uppercase tracking-widest font-semibold border border-soft-gold/40 text-soft-gold hover:bg-soft-gold/10 disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-300"
                >
                  {updating ? 'Saving…' : 'Save Status'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
