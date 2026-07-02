import React, { useState, useEffect, useRef, useCallback } from 'react';
import axios from 'axios';

// ── Dedicated axios instance pointing at /api (not /api/v1) ──────────────────
const waApi = axios.create({
  baseURL: (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1').replace('/api/v1', '/api'),
  timeout: 30000,
});
waApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ── helpers ──────────────────────────────────────────────────────────────────
const fmtDate = (iso) =>
  iso ? new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

const PRIORITY_COLORS = {
  Low:    'bg-stone-500/10 text-stone-500 border-stone-500/20',
  Medium: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
  High:   'bg-amber-500/10 text-amber-600 border-amber-500/20',
  Urgent: 'bg-red-500/10 text-red-500 border-red-500/20',
};

const STATUS_COLORS = {
  New:              'bg-blue-500/10 text-blue-500 border-blue-500/20',
  Contacted:        'bg-purple-500/10 text-purple-500 border-purple-500/20',
  'Quotation Sent': 'bg-amber-500/10 text-amber-600 border-amber-500/20',
  Won:              'bg-emerald-500/10 text-emerald-600 border-emerald-500/20',
  Lost:             'bg-stone-500/10 text-stone-500 border-stone-500/20',
};

const AUTO_COLORS = {
  'Automation Active': 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20',
  'Human Controlled':  'bg-red-500/10 text-red-500 border-red-500/20',
};

function Badge({ label, colorClass }) {
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] uppercase tracking-wider font-semibold border w-fit ${colorClass}`}>
      {label}
    </span>
  );
}

// WhatsApp SVG icon
const WaIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
  </svg>
);

// ── component ─────────────────────────────────────────────────────────────────
export default function WhatsAppLeads() {
  const [leads, setLeads]           = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });
  const [loading, setLoading]       = useState(false);
  const [error, setError]           = useState(null);

  const [search, setSearch]                 = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter]     = useState('all');
  const [autoFilter, setAutoFilter]         = useState('all');
  const [page, setPage]                     = useState(1);
  const LIMIT = 15;

  const [selected, setSelected]   = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  // debounce search
  const debRef = useRef(null);
  useEffect(() => {
    clearTimeout(debRef.current);
    debRef.current = setTimeout(() => { setDebouncedSearch(search); setPage(1); }, 300);
    return () => clearTimeout(debRef.current);
  }, [search]);

  const fetchLeads = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = { page, limit: LIMIT };
      if (statusFilter !== 'all') params.status = statusFilter;
      if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
      const res = await waApi.get('/leads', { params });
      let data = res.data.data ?? [];
      // client-side filter for automationStatus (backend supports it via query too)
      if (autoFilter !== 'all') {
        data = data.filter(l => l.automationStatus === autoFilter);
      }
      setLeads(data);
      setPagination(res.data.pagination ?? { total: data.length, page: 1, pages: 1 });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load WhatsApp leads.');
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter, autoFilter, debouncedSearch]);

  useEffect(() => { fetchLeads(); }, [fetchLeads]);
  useEffect(() => { setPage(1); }, [statusFilter, autoFilter]);

  // handover
  const handleHandover = async (lead) => {
    if (!window.confirm(`Set "${lead.customerName}" to Human Controlled?`)) return;
    setActionLoading(true);
    try {
      await waApi.patch(`/leads/${lead.id || lead._id}/handover`);
      fetchLeads();
      setSelected(null);
    } catch (err) {
      alert(err.response?.data?.message || 'Action failed.');
    } finally {
      setActionLoading(false);
    }
  };

  // resume automation
  const handleResume = async (lead) => {
    if (!window.confirm(`Resume automation for "${lead.customerName}"?`)) return;
    setActionLoading(true);
    try {
      await waApi.patch(`/leads/${lead.id || lead._id}/resume`);
      fetchLeads();
      setSelected(null);
    } catch (err) {
      alert(err.response?.data?.message || 'Action failed.');
    } finally {
      setActionLoading(false);
    }
  };

  // delete
  const handleDelete = async (lead) => {
    if (!window.confirm(`Permanently delete lead "${lead.customerName}"?`)) return;
    setActionLoading(true);
    try {
      await waApi.delete(`/leads/${lead.id || lead._id}`);
      fetchLeads();
      if (selected?.id === lead.id) setSelected(null);
    } catch (err) {
      alert(err.response?.data?.message || 'Delete failed.');
    } finally {
      setActionLoading(false);
    }
  };

  const STATUS_OPTIONS = ['New', 'Contacted', 'Quotation Sent', 'Won', 'Lost'];
  const PRIORITY_OPTIONS = ['Low', 'Medium', 'High', 'Urgent'];

  // helper: update both leads array and selected state after a PATCH
  const refreshLead = (updatedLead) => {
    setLeads((prev) =>
      prev.map((l) => (l.id === updatedLead.id || l._id === updatedLead._id) ? updatedLead : l)
    );
    setSelected(updatedLead);
  };

  // Open WhatsApp: open wa.me, then PATCH status/response times
  const handleOpenWhatsApp = async (lead) => {
    window.open('https://wa.me/' + lead.phone.replace(/\D/g, ''), '_blank');
    try {
      const now = new Date().toISOString();
      const body = { status: 'Contacted', lastResponseTime: now };
      if (!lead.firstResponseTime) body.firstResponseTime = now;
      const res = await waApi.patch(`/leads/${lead.id || lead._id}`, body);
      refreshLead(res.data.data ?? res.data);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update lead after opening WhatsApp.');
    }
  };

  // Generic PATCH helper for inline controls
  const handlePatchLead = async (lead, patch) => {
    try {
      const res = await waApi.patch(`/leads/${lead.id || lead._id}`, patch);
      refreshLead(res.data.data ?? res.data);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update lead.');
    }
  };

  return (
    <div className="flex flex-col gap-8 font-sans">

      {/* ── Page header ── */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-2xl text-charcoal dark:text-warm-white font-bold flex items-center gap-2">
            <span className="text-emerald-500"><WaIcon /></span>
            WhatsApp Leads
          </h1>
          <p className="text-[11px] text-stone-grey mt-0.5">Leads captured from WhatsApp automation</p>
        </div>
        <span className="text-[10px] text-stone-grey bg-black/5 dark:bg-warm-white/5 border border-gray-200 dark:border-warm-white/10 px-3 py-1 rounded-full">
          {pagination.total} total
        </span>
      </div>

      {/* ── Filters ── */}
      <div className="glass-card p-5 flex flex-col md:flex-row items-center gap-4 flex-wrap">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name or phone…"
          className="w-full md:w-72 bg-white dark:bg-matte-black border border-gray-200 dark:border-warm-white/10 rounded-xl px-4 py-2.5 text-xs text-charcoal dark:text-warm-white focus:outline-none focus:border-soft-gold/50 transition-all"
        />

        {/* Status filters */}
        <div className="flex flex-wrap gap-1.5">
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

        {/* Automation filters */}
        <div className="flex gap-1.5">
          {['all', 'Automation Active', 'Human Controlled'].map((s) => (
            <button
              key={s}
              onClick={() => setAutoFilter(s)}
              className={`px-3 py-1.5 rounded-xl text-[10px] uppercase tracking-widest border transition-all font-semibold ${
                autoFilter === s
                  ? s === 'Human Controlled'
                    ? 'bg-red-500 text-white border-red-500'
                    : s === 'Automation Active'
                    ? 'bg-emerald-500 text-white border-emerald-500'
                    : 'bg-soft-gold text-matte-black border-soft-gold'
                  : 'bg-transparent text-stone-grey border-gray-200 dark:border-warm-white/10 hover:bg-black/5 dark:hover:bg-warm-white/5'
              }`}
            >
              {s === 'all' ? 'All Bots' : s === 'Automation Active' ? '🤖 Active' : '👤 Human'}
            </button>
          ))}
        </div>
      </div>

      {/* ── Main grid ── */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">

        {/* ── Table ── */}
        <div className={`glass-card p-6 flex flex-col gap-4 ${selected ? 'xl:col-span-8' : 'xl:col-span-12'}`}>
          {error && <p className="text-red-400 text-xs text-center py-4">{error}</p>}

          <div className="overflow-x-auto w-full">
            <table className="w-full text-left text-xs font-light text-stone-grey border-collapse">
              <thead>
                <tr className="border-b border-gray-200 dark:border-warm-white/10 text-[9px] uppercase tracking-widest font-semibold">
                  <th className="py-3 px-2">Customer</th>
                  <th className="py-3 px-2">Phone</th>
                  <th className="py-3 px-2">Service</th>
                  <th className="py-3 px-2">Priority</th>
                  <th className="py-3 px-2">Status</th>
                  <th className="py-3 px-2">Bot</th>
                  <th className="py-3 px-2">Budget</th>
                  <th className="py-3 px-2">Latest Msg</th>
                  <th className="py-3 px-2">Last Interaction</th>
                  <th className="py-3 px-2">Source</th>
                  <th className="py-3 px-2">Created</th>
                  <th className="py-3 px-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading && (
                  <tr><td colSpan={12} className="text-center py-12 text-stone-grey text-xs">Loading…</td></tr>
                )}
                {!loading && leads.length === 0 && (
                  <tr><td colSpan={12} className="text-center py-12 text-stone-grey font-light">No WhatsApp leads found.</td></tr>
                )}
                {!loading && leads.map((lead) => (
                  <tr
                    key={lead.id || lead._id}
                    onClick={() => setSelected(lead)}
                    className={`border-b border-gray-200/50 dark:border-warm-white/5 hover:bg-black/5 dark:hover:bg-warm-white/5 transition-colors cursor-pointer ${
                      selected?.id === lead.id ? 'bg-black/5 dark:bg-warm-white/5' : ''
                    }`}
                  >
                    <td className="py-3 px-2 font-semibold text-charcoal dark:text-warm-white whitespace-nowrap">
                      {lead.customerName}
                    </td>
                    <td className="py-3 px-2 whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <span>{lead.phone}</span>
                        <a
                          href={`https://wa.me/${lead.phone.replace(/\D/g, '')}`}
                          target="_blank" rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="text-emerald-500 hover:text-emerald-400"
                        >
                          <WaIcon />
                        </a>
                      </div>
                    </td>
                    <td className="py-3 px-2 text-[10px] max-w-[120px] truncate">
                      {lead.interestedService || '—'}
                    </td>
                    <td className="py-3 px-2">
                      <Badge label={lead.priority || 'Medium'} colorClass={PRIORITY_COLORS[lead.priority] || PRIORITY_COLORS.Medium} />
                    </td>
                    <td className="py-3 px-2">
                      <Badge label={lead.status || 'New'} colorClass={STATUS_COLORS[lead.status] || STATUS_COLORS.New} />
                    </td>
                    <td className="py-3 px-2">
                      <Badge
                        label={lead.automationStatus === 'Human Controlled' ? '👤 Human' : '🤖 Bot'}
                        colorClass={AUTO_COLORS[lead.automationStatus] || AUTO_COLORS['Automation Active']}
                      />
                    </td>
                    <td className="py-3 px-2 text-[10px]">{lead.budget || '—'}</td>
                    <td className="py-3 px-2 text-[10px] max-w-[160px] truncate">
                      {lead.latestMessage
                        ? lead.latestMessage.slice(0, 40) + (lead.latestMessage.length > 40 ? '…' : '')
                        : '—'}
                    </td>
                    <td className="py-3 px-2 text-[10px] whitespace-nowrap">{fmtDate(lead.lastInteractionTimestamp)}</td>
                    <td className="py-3 px-2 text-[10px]">{lead.source || 'WhatsApp'}</td>
                    <td className="py-3 px-2 text-[10px] whitespace-nowrap">{fmtDate(lead.createdAt)}</td>
                    <td className="py-3 px-2 text-right" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => handleDelete(lead)}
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
                <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)}
                  className="px-4 py-1.5 rounded-xl text-[10px] uppercase tracking-widest border border-gray-200 dark:border-warm-white/10 text-stone-grey hover:text-charcoal disabled:opacity-30 disabled:cursor-not-allowed transition-all">
                  Prev
                </button>
                <button disabled={page >= pagination.pages} onClick={() => setPage((p) => p + 1)}
                  className="px-4 py-1.5 rounded-xl text-[10px] uppercase tracking-widest border border-gray-200 dark:border-warm-white/10 text-stone-grey hover:text-charcoal disabled:opacity-30 disabled:cursor-not-allowed transition-all">
                  Next
                </button>
              </div>
            </div>
          )}
        </div>

        {/* ── Detail Panel ── */}
        {selected && (
          <div className="xl:col-span-4 glass-card p-6 flex flex-col gap-5 relative">
            <button onClick={() => setSelected(null)}
              className="absolute top-4 right-4 text-stone-grey hover:text-charcoal dark:hover:text-warm-white">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            <h3 className="font-serif text-lg text-soft-gold border-b border-gray-200/60 dark:border-warm-white/10 pb-3 font-semibold">
              Lead Details
            </h3>

            <div className="flex flex-col gap-4 text-xs">
              <div>
                <span className="text-[10px] text-stone-grey uppercase tracking-widest block mb-0.5 font-semibold">Customer</span>
                <p className="text-sm font-semibold text-charcoal dark:text-warm-white">{selected.customerName}</p>
              </div>

              <div>
                <span className="text-[10px] text-stone-grey uppercase tracking-widest block mb-0.5 font-semibold">Phone</span>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-semibold text-soft-gold">{selected.phone}</span>
                  <a
                    href={`https://wa.me/${selected.phone.replace(/\D/g, '')}`}
                    target="_blank" rel="noopener noreferrer"
                    className="text-emerald-500 hover:text-emerald-400"
                  >
                    <WaIcon />
                  </a>
                  <button
                    onClick={() => handleOpenWhatsApp(selected)}
                    disabled={actionLoading}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[10px] uppercase tracking-widest font-semibold border border-emerald-500/40 text-emerald-600 hover:bg-emerald-500/10 disabled:opacity-40 transition-all"
                  >
                    <WaIcon /> Open WhatsApp
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="text-[10px] text-stone-grey uppercase tracking-widest block mb-1 font-semibold">Status</span>
                  <select
                    value={selected.status || 'New'}
                    onChange={(e) => handlePatchLead(selected, { status: e.target.value })}
                    className="w-full bg-white dark:bg-matte-black border border-gray-200 dark:border-warm-white/10 rounded-lg px-2 py-1 text-[11px] text-charcoal dark:text-warm-white focus:outline-none focus:border-soft-gold/50 transition-all"
                  >
                    {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <span className="text-[10px] text-stone-grey uppercase tracking-widest block mb-1 font-semibold">Priority</span>
                  <select
                    value={selected.priority || 'Medium'}
                    onChange={(e) => handlePatchLead(selected, { priority: e.target.value })}
                    className="w-full bg-white dark:bg-matte-black border border-gray-200 dark:border-warm-white/10 rounded-lg px-2 py-1 text-[11px] text-charcoal dark:text-warm-white focus:outline-none focus:border-soft-gold/50 transition-all"
                  >
                    {PRIORITY_OPTIONS.map((p) => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <span className="text-[10px] text-stone-grey uppercase tracking-widest block mb-1 font-semibold">Assigned To</span>
                <input
                  type="text"
                  defaultValue={selected.assignedTo || ''}
                  key={selected.id || selected._id}
                  onBlur={(e) => {
                    const val = e.target.value.trim();
                    if (val !== (selected.assignedTo || '').trim()) {
                      handlePatchLead(selected, { assignedTo: val });
                    }
                  }}
                  placeholder="Unassigned"
                  className="w-full bg-white dark:bg-matte-black border border-gray-200 dark:border-warm-white/10 rounded-lg px-2 py-1 text-[11px] text-charcoal dark:text-warm-white focus:outline-none focus:border-soft-gold/50 transition-all"
                />
              </div>

              <div>
                <span className="text-[10px] text-stone-grey uppercase tracking-widest block mb-1 font-semibold">Automation</span>
                <Badge
                  label={selected.automationStatus === 'Human Controlled' ? '👤 Human Controlled' : '🤖 Automation Active'}
                  colorClass={AUTO_COLORS[selected.automationStatus] || AUTO_COLORS['Automation Active']}
                />
              </div>

              {selected.interestedService && (
                <div>
                  <span className="text-[10px] text-stone-grey uppercase tracking-widest block mb-0.5 font-semibold">Interested In</span>
                  <p className="text-charcoal dark:text-warm-white font-medium">{selected.interestedService}</p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="text-[10px] text-stone-grey uppercase tracking-widest block mb-0.5 font-semibold">Source</span>
                  <p className="text-charcoal dark:text-warm-white">{selected.source || 'WhatsApp'}</p>
                </div>
                <div>
                  <span className="text-[10px] text-stone-grey uppercase tracking-widest block mb-0.5 font-semibold">Created</span>
                  <p className="text-charcoal dark:text-warm-white">{fmtDate(selected.createdAt)}</p>
                </div>
              </div>

              {selected.latestInteractionTime && (
                <div>
                  <span className="text-[10px] text-stone-grey uppercase tracking-widest block mb-0.5 font-semibold">Last Interaction</span>
                  <p className="text-charcoal dark:text-warm-white">{fmtDate(selected.latestInteractionTime)}</p>
                </div>
              )}

              {selected.budget && (
                <div>
                  <span className="text-[10px] text-stone-grey uppercase tracking-widest block mb-0.5 font-semibold">Budget</span>
                  <p className="text-charcoal dark:text-warm-white font-medium">{selected.budget}</p>
                </div>
              )}
              {selected.latestMessage && (
                <div>
                  <span className="text-[10px] text-stone-grey uppercase tracking-widest block mb-0.5 font-semibold">Last Message</span>
                  <p className="text-charcoal dark:text-warm-white text-[11px] italic">"{selected.latestMessage}"</p>
                </div>
              )}
              {selected.lastInteractionTimestamp && (
                <div>
                  <span className="text-[10px] text-stone-grey uppercase tracking-widest block mb-0.5 font-semibold">Last Interaction</span>
                  <p className="text-charcoal dark:text-warm-white">{fmtDate(selected.lastInteractionTimestamp)}</p>
                </div>
              )}

              {/* Handover / Resume actions */}
              <div className="pt-4 border-t border-gray-200 dark:border-warm-white/10 flex flex-col gap-2">
                <span className="text-[10px] text-stone-grey uppercase tracking-widest font-semibold">Actions</span>

                <button
                  disabled={actionLoading}
                  onClick={() => handleOpenWhatsApp(selected)}
                  className="w-full py-2.5 rounded-xl text-[10px] uppercase tracking-widest font-semibold border border-emerald-500/40 text-emerald-600 hover:bg-emerald-500/10 disabled:opacity-40 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-1.5"
                >
                  <WaIcon /> Open WhatsApp
                </button>
              </div>

              {/* Bot Controls */}
              <div className="flex flex-col gap-2">
                <span className="text-[10px] text-stone-grey uppercase tracking-widest font-semibold">Bot Controls</span>

                {selected.automationStatus !== 'Human Controlled' ? (
                  <button
                    disabled={actionLoading}
                    onClick={() => handleHandover(selected)}
                    className="w-full py-2.5 rounded-xl text-[10px] uppercase tracking-widest font-semibold border border-red-500/40 text-red-500 hover:bg-red-500/10 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                  >
                    👤 Take Over (Human Control)
                  </button>
                ) : (
                  <button
                    disabled={actionLoading}
                    onClick={() => handleResume(selected)}
                    className="w-full py-2.5 rounded-xl text-[10px] uppercase tracking-widest font-semibold border border-emerald-500/40 text-emerald-600 hover:bg-emerald-500/10 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                  >
                    🤖 Resume Automation
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
