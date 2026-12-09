import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart,
  Bar,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import api from '../lib/axios';
import { Users, Layers, CheckSquare, ArrowRight } from '../components/Icons';

const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const STATUS_COLORS = {
  new: '#3B82F6',
  'in-progress': '#F59E0B',
  completed: '#10B981',
  cancelled: '#71717A',
  New: '#3B82F6',
  Contacted: '#8B5CF6',
  'Quotation Sent': '#F59E0B',
  Won: '#10B981',
  Lost: '#EF4444',
  Pending: '#F59E0B',
  Confirmed: '#3B82F6',
  Completed: '#10B981',
  Cancelled: '#71717A',
};

const PALETTE = ['#D4AF37', '#10B981', '#3B82F6', '#8B5CF6', '#F59E0B', '#EC4899', '#06B6D4'];

function Skeleton({ className = '' }) {
  return (
    <div className={`animate-pulse rounded-xl bg-black/5 dark:bg-warm-white/5 ${className}`} />
  );
}

export function StatusBadge({ status }) {
  const map = {
    new: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
    'in-progress': 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20',
    completed: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
    cancelled: 'bg-stone-500/10 text-stone-600 dark:text-stone-400 border-stone-500/20',
  };
  const dotMap = {
    new: 'bg-blue-500',
    'in-progress': 'bg-amber-500',
    completed: 'bg-emerald-500',
    cancelled: 'bg-stone-400',
  };
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] uppercase tracking-wider font-semibold border w-fit ${map[status] ?? map.cancelled}`}>
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotMap[status] ?? dotMap.cancelled}`} />
      {status}
    </span>
  );
}

const tooltipStyle = {
  backgroundColor: '#141414',
  borderColor: '#D4AF37',
  borderRadius: '12px',
  color: '#fff',
  fontSize: '11px',
  padding: '8px 12px',
};

function DonutCard({ title, subtitle, items, emptyLabel = 'No records yet' }) {
  const total = items.reduce((sum, item) => sum + item.value, 0);

  return (
    <div className="glass-card p-6 flex flex-col gap-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-base font-serif text-charcoal dark:text-warm-white">{title}</h3>
          <p className="text-stone-grey text-[11px]">{subtitle}</p>
        </div>
        <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold bg-soft-gold/10 text-soft-gold border border-soft-gold/20">
          {total} total
        </span>
      </div>

      {total === 0 ? (
        <div className="h-[220px] flex items-center justify-center text-xs text-stone-grey">
          {emptyLabel}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 items-center gap-4">
          <div className="h-[210px] w-full relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={items}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={78}
                  paddingAngle={3}
                  stroke="none"
                >
                  {items.map((entry, idx) => (
                    <Cell
                      key={entry.name}
                      fill={entry.color || PALETTE[idx % PALETTE.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={tooltipStyle}
                  itemStyle={{ color: '#fff', fontSize: '11px' }}
                  formatter={(value, name) => [`${value} (${Math.round((value / total) * 100)}%)`, name]}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-2xl font-serif font-bold text-charcoal dark:text-warm-white leading-none">
                {total}
              </span>
              <span className="text-[9px] uppercase tracking-widest text-stone-grey mt-1">Total</span>
            </div>
          </div>

          <div className="flex flex-col gap-2.5">
            {items.map((item, idx) => {
              const pct = total > 0 ? Math.round((item.value / total) * 100) : 0;
              const color = item.color || PALETTE[idx % PALETTE.length];
              return (
                <div key={item.name} className="flex items-center justify-between text-xs gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: color }}
                    />
                    <span className="truncate capitalize text-charcoal dark:text-warm-white font-medium">
                      {item.name.replace(/-/g, ' ')}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-semibold text-charcoal dark:text-warm-white">{item.value}</span>
                    <span className="text-[10px] text-stone-grey w-8 text-right">{pct}%</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default function Dashboard() {
  const currentYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [chartType, setChartType] = useState('bar');
  const [channelFilter, setChannelFilter] = useState('all');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadDashboard = useCallback(async (year) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/dashboard', { params: { year } });
      setData(res.data);
    } catch (err) {
      setError('Failed to load dashboard data.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard(selectedYear);
  }, [selectedYear, loadDashboard]);

  const yearOptions = [currentYear - 1, currentYear, currentYear + 1];

  const chartData = (data?.monthlyLeads ?? []).map((m) => ({
    month: MONTH_LABELS[(m.month ?? 1) - 1],
    website: m.count ?? 0,
    whatsapp: m.whatsappCount ?? 0,
    total: m.total ?? (m.count ?? 0) + (m.whatsappCount ?? 0),
  }));

  const statusMap = {};
  (data?.leadsByStatus ?? []).forEach(({ _id, count }) => {
    statusMap[_id] = count;
  });

  const totalWebsite = data?.totalLeads ?? 0;
  const totalWhatsApp = data?.totalWhatsAppLeads ?? 0;
  const totalEnquiries = totalWebsite + totalWhatsApp;

  const channelMixItems = [
    { name: 'Website Leads', value: totalWebsite, color: '#D4AF37' },
    { name: 'WhatsApp Leads', value: totalWhatsApp, color: '#10B981' },
  ].filter((d) => d.value > 0);

  const websiteStatusItems = (data?.leadsByStatus ?? []).map(({ _id, count }, idx) => ({
    name: _id || 'unknown',
    value: count,
    color: STATUS_COLORS[_id] || PALETTE[idx % PALETTE.length],
  }));

  const whatsappStatusItems = (data?.whatsappByStatus ?? []).map(({ _id, count }, idx) => ({
    name: _id || 'unknown',
    value: count,
    color: STATUS_COLORS[_id] || PALETTE[idx % PALETTE.length],
  }));

  const siteVisitItems = (data?.siteVisitsByStatus ?? []).map(({ _id, count }, idx) => ({
    name: _id || 'unknown',
    value: count,
    color: STATUS_COLORS[_id] || PALETTE[idx % PALETTE.length],
  }));

  const serviceItems = (data?.leadsByService ?? []).map(({ _id, count }, idx) => ({
    name: (_id || 'general').replace(/-/g, ' '),
    value: count,
    color: PALETTE[idx % PALETTE.length],
  }));

  const kpis = [
    {
      label: 'Total Enquiries',
      value: totalEnquiries,
      icon: <Users className="w-5 h-5" />,
      color: 'text-soft-gold',
      bg: 'bg-soft-gold/10 border-soft-gold/20',
    },
    {
      label: 'Website Leads',
      value: totalWebsite,
      icon: <Users className="w-5 h-5" />,
      color: 'text-blue-400',
      bg: 'bg-blue-500/10 border-blue-500/20',
      link: '/leads',
    },
    {
      label: 'WhatsApp Leads',
      value: totalWhatsApp,
      icon: (
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
        </svg>
      ),
      color: 'text-emerald-500',
      bg: 'bg-emerald-500/10 border-emerald-500/20',
      link: '/whatsapp-leads',
    },
    {
      label: 'Active Services',
      value: data?.totalServices ?? 0,
      icon: <Layers className="w-5 h-5" />,
      color: 'text-purple-400',
      bg: 'bg-purple-500/10 border-purple-500/20',
      link: '/services',
    },
    {
      label: 'Total Projects',
      value: data?.totalProjects ?? 0,
      icon: <CheckSquare className="w-5 h-5" />,
      color: 'text-cyan-400',
      bg: 'bg-cyan-500/10 border-cyan-500/20',
      link: '/projects',
    },
    {
      label: 'Pending Site Visits',
      value: data?.pendingSiteVisits ?? 0,
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-5 h-5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      ),
      color: 'text-amber-500',
      bg: 'bg-amber-500/10 border-amber-500/20',
      link: '/site-visits',
    },
  ];

  return (
    <div className="flex flex-col gap-8 font-sans">
      {/* Power BI-style Slicer & Filter Toolbar */}
      <div className="glass-card p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-serif text-charcoal dark:text-warm-white">
            Executive BI Analytics
          </h2>
          <p className="text-[11px] text-stone-grey">
            Real-time MongoDB aggregations across leads, WhatsApp pipeline &amp; site visits.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Channel Slicer */}
          <div className="flex items-center rounded-xl border border-gray-200 dark:border-warm-white/10 p-1 bg-white/50 dark:bg-luxury-black/40 text-[11px]">
            {[
              { id: 'all', label: 'All Channels' },
              { id: 'website', label: 'Website' },
              { id: 'whatsapp', label: 'WhatsApp' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setChannelFilter(opt.id)}
                className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                  channelFilter === opt.id
                    ? 'bg-soft-gold text-matte-black font-semibold'
                    : 'text-stone-grey hover:text-charcoal dark:hover:text-warm-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Year Slicer */}
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
            className="bg-white dark:bg-luxury-black/60 border border-gray-200 dark:border-warm-white/10 rounded-xl px-3 py-2 text-xs text-charcoal dark:text-warm-white focus:outline-none focus:border-soft-gold"
          >
            {yearOptions.map((y) => (
              <option key={y} value={y}>Year: {y}</option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => loadDashboard(selectedYear)}
            className="px-3.5 py-2 rounded-xl border border-soft-gold/30 text-soft-gold hover:bg-soft-gold/10 text-xs font-semibold uppercase tracking-wider transition-colors"
          >
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <div className="px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-xs">
          {error}
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-5">
        {loading
          ? Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-28" />)
          : kpis.map((kpi) => {
              const inner = (
                <div className="glass-card p-5 flex items-center justify-between hover:shadow-lg transition-shadow h-full">
                  <div className="flex flex-col gap-1">
                    <span className="text-[10px] text-stone-grey uppercase tracking-widest font-semibold">
                      {kpi.label}
                    </span>
                    <span className="text-3xl font-serif text-charcoal dark:text-warm-white font-bold">
                      {kpi.value}
                    </span>
                  </div>
                  <div className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${kpi.bg} ${kpi.color}`}>
                    {kpi.icon}
                  </div>
                </div>
              );
              return kpi.link ? (
                <Link key={kpi.label} to={kpi.link}>{inner}</Link>
              ) : (
                <div key={kpi.label}>{inner}</div>
              );
            })}
      </div>

      {/* Power BI Donut / Pie Charts Grid */}
      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-72" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <DonutCard
            title="Lead Channel Distribution"
            subtitle="Website enquiries vs WhatsApp bot leads."
            items={channelMixItems}
          />
          <DonutCard
            title="Website Leads by Status"
            subtitle="Live conversion breakdown of web form leads."
            items={websiteStatusItems}
          />
          <DonutCard
            title="WhatsApp Pipeline Stages"
            subtitle="Distribution across New, Contacted, Quotation & Won."
            items={whatsappStatusItems}
          />
          <DonutCard
            title="Site Visits & Service Demand"
            subtitle="Scheduled site visit statuses across all leads."
            items={siteVisitItems.length > 0 ? siteVisitItems : serviceItems}
          />
        </div>
      )}

      {/* Monthly Acquisition Trend (Bar / Area toggle) */}
      <div className="glass-card p-6 sm:p-8 flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-serif text-charcoal dark:text-warm-white mb-1">
              Monthly Lead Acquisition ({selectedYear})
            </h2>
            <p className="text-stone-grey text-xs">
              Website &amp; WhatsApp enquiries per month for {selectedYear}.
            </p>
          </div>

          <div className="flex items-center rounded-xl border border-gray-200 dark:border-warm-white/10 p-1 bg-white/50 dark:bg-luxury-black/40 text-[11px]">
            {[
              { id: 'bar', label: 'Bar Chart' },
              { id: 'area', label: 'Area Trend' },
            ].map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => setChartType(mode.id)}
                className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                  chartType === mode.id
                    ? 'bg-soft-gold text-matte-black font-semibold'
                    : 'text-stone-grey hover:text-charcoal dark:hover:text-warm-white'
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <Skeleton className="h-[320px] w-full" />
        ) : (
          <div className="h-[320px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              {chartType === 'bar' ? (
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-gray-200 dark:text-zinc-800/80" vertical={false} />
                  <XAxis dataKey="month" stroke="#8E8D8A" fontSize={10} tickLine={false} axisLine={false} />
                  <YAxis stroke="#8E8D8A" fontSize={10} tickLine={false} axisLine={false} allowDecimals={false} />
                  <Tooltip cursor={{ fill: 'rgba(212,175,55,0.06)' }} contentStyle={tooltipStyle} />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '12px' }} />
                  {(channelFilter === 'all' || channelFilter === 'website') && (
                    <Bar dataKey="website" name="Website Leads" fill="#D4AF37" radius={[4, 4, 0, 0]} maxBarSize={28} />
                  )}
                  {(channelFilter === 'all' || channelFilter === 'whatsapp') && (
                    <Bar dataKey="whatsapp" name="WhatsApp Leads" fill="#10B981" radius={[4, 4, 0, 0]} maxBarSize={28} />
                  )}
                </BarChart>
              ) : (
                <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-gray-200 dark:text-zinc-800/80" vertical={false} />
                  <XAxis dataKey="month" stroke="#8E8D8A" fontSize={10} tickLine={false} axisLine={false} />
                  <YAxis stroke="#8E8D8A" fontSize={10} tickLine={false} axisLine={false} allowDecimals={false} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '12px' }} />
                  {(channelFilter === 'all' || channelFilter === 'website') && (
                    <Area type="monotone" dataKey="website" name="Website Leads" stroke="#D4AF37" fill="#D4AF37" fillOpacity={0.2} strokeWidth={2} />
                  )}
                  {(channelFilter === 'all' || channelFilter === 'whatsapp') && (
                    <Area type="monotone" dataKey="whatsapp" name="WhatsApp Leads" stroke="#10B981" fill="#10B981" fillOpacity={0.2} strokeWidth={2} />
                  )}
                </AreaChart>
              )}
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Leads by Status mini-row */}
      {!loading && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {['new', 'in-progress', 'completed', 'cancelled'].map((s) => (
            <div key={s} className="glass-card p-5 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <StatusBadge status={s} />
              </div>
              <span className="text-3xl font-serif text-charcoal dark:text-warm-white font-bold leading-none">
                {statusMap[s] ?? 0}
              </span>
              <span className="text-[10px] uppercase tracking-widest text-stone-grey font-medium">website leads</span>
            </div>
          ))}
        </div>
      )}

      {/* Recent Leads Table */}
      <div className="glass-card p-8 flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-serif text-charcoal dark:text-warm-white mb-1">Recent Leads</h2>
            <p className="text-stone-grey text-xs">Last 5 incoming client enquiries.</p>
          </div>
          <Link
            to="/leads"
            className="text-xs text-soft-gold hover:underline flex items-center gap-1 uppercase tracking-widest font-semibold"
          >
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="flex flex-col gap-3">
            {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-10" />)}
          </div>
        ) : (
          <div className="overflow-x-auto w-full">
            <table className="w-full text-left text-xs font-light text-stone-grey border-collapse">
              <thead>
                <tr className="border-b border-gray-200 dark:border-warm-white/10 text-stone-grey uppercase tracking-widest text-[9px] font-semibold">
                  <th className="py-4 px-2">Name</th>
                  <th className="py-4 px-2">Phone</th>
                  <th className="py-4 px-2">Service Type</th>
                  <th className="py-4 px-2">Status</th>
                  <th className="py-4 px-2 text-right">Created</th>
                </tr>
              </thead>
              <tbody>
                {(data?.recentLeads ?? []).map((lead) => (
                  <tr key={lead._id} className="border-b border-gray-200/50 dark:border-warm-white/5 hover:bg-black/5 dark:hover:bg-warm-white/5 transition-colors">
                    <td className="py-3 px-2 font-semibold text-charcoal dark:text-warm-white">{lead.name}</td>
                    <td className="py-3 px-2 text-[10px] text-stone-grey">{lead.phone}</td>
                    <td className="py-3 px-2 uppercase tracking-wide text-[10px] text-charcoal dark:text-warm-white font-medium">
                      {(lead.serviceType || lead.type || '—').replace(/-/g, ' ')}
                    </td>
                    <td className="py-3 px-2">
                      <StatusBadge status={lead.status} />
                    </td>
                    <td className="py-3 px-2 text-right text-[10px] text-stone-grey">
                      {lead.createdAt ? new Date(lead.createdAt).toLocaleDateString() : '—'}
                    </td>
                  </tr>
                ))}
                {(data?.recentLeads ?? []).length === 0 && (
                  <tr>
                    <td colSpan={5} className="text-center py-10 text-stone-grey font-light">
                      No leads yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
