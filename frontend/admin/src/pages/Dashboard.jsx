import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import api from '../lib/axios';
import { Users, Layers, CheckSquare, ArrowRight } from '../components/Icons';

// Month abbreviations for the BarChart X-axis
const MONTH_LABELS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

// Skeleton shimmer block
function Skeleton({ className = '' }) {
  return (
    <div className={`animate-pulse rounded-xl bg-black/5 dark:bg-warm-white/5 ${className}`} />
  );
}

// Status badge helper (shared)
export function StatusBadge({ status }) {
  const map = {
    new:          'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
    'in-progress':'bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20',
    completed:    'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
    cancelled:    'bg-stone-500/10 text-stone-600 dark:text-stone-400 border-stone-500/20',
  };
  const dotMap = {
    new:          'bg-blue-500',
    'in-progress':'bg-amber-500',
    completed:    'bg-emerald-500',
    cancelled:    'bg-stone-400',
  };
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] uppercase tracking-wider font-semibold border w-fit ${map[status] ?? map.cancelled}`}>
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotMap[status] ?? dotMap.cancelled}`} />
      {status}
    </span>
  );
}

export default function Dashboard() {
  const [data, setData]     = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]   = useState(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const res = await api.get('/dashboard');
        if (!cancelled) setData(res.data);
      } catch (err) {
        if (!cancelled) setError('Failed to load dashboard data.');
        console.error(err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, []);

  // Build chart data — always 12 bars with proper month labels
  const chartData = (data?.monthlyLeads ?? []).map((m) => ({
    month: MONTH_LABELS[(m.month ?? 1) - 1],
    count: m.count,
  }));

  // KPI: flatten leadsByStatus array into a quick-lookup map
  const statusMap = {};
  (data?.leadsByStatus ?? []).forEach(({ _id, count }) => {
    statusMap[_id] = count;
  });

  const kpis = [
    {
      label: 'Total Leads',
      value: data?.totalLeads ?? 0,
      icon: <Users className="w-5 h-5" />,
      color: 'text-soft-gold',
      bg: 'bg-soft-gold/10 border-soft-gold/20',
    },
    {
      label: 'Active Services',
      value: data?.totalServices ?? 0,
      icon: <Layers className="w-5 h-5" />,
      color: 'text-purple-400',
      bg: 'bg-purple-500/10 border-purple-500/20',
    },
    {
      label: 'Total Projects',
      value: data?.totalProjects ?? 0,
      icon: <CheckSquare className="w-5 h-5" />,
      color: 'text-emerald-400',
      bg: 'bg-emerald-500/10 border-emerald-500/20',
    },
    {
      label: 'WhatsApp Leads',
      value: data?.totalWhatsAppLeads ?? 0,
      icon: (
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
        </svg>
      ),
      color: 'text-emerald-500',
      bg: 'bg-emerald-500/10 border-emerald-500/20',
      link: '/whatsapp-leads',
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
    <div className="flex flex-col gap-10 font-sans">

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
        {loading
          ? Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-28" />
            ))
          : kpis.map((kpi) => {
              const inner = (
                <div key={kpi.label} className="glass-card p-6 flex items-center justify-between hover:shadow-lg transition-shadow">
                  <div className="flex flex-col gap-1">
                    <span className="text-[10px] text-stone-grey uppercase tracking-widest font-semibold">
                      {kpi.label}
                    </span>
                    <span className="text-3xl font-serif text-charcoal dark:text-warm-white font-bold">{kpi.value}</span>
                  </div>
                  <div className={`w-10 h-10 rounded-xl border flex items-center justify-center ${kpi.bg} ${kpi.color}`}>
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

      {/* Leads by Status mini-row */}
      {!loading && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {['new','in-progress','completed','cancelled'].map((s) => (
            <div key={s} className="glass-card p-5 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <StatusBadge status={s} />
              </div>
              <span className="text-3xl font-serif text-charcoal dark:text-warm-white font-bold leading-none">
                {statusMap[s] ?? 0}
              </span>
              <span className="text-[10px] uppercase tracking-widest text-stone-grey font-medium">leads</span>
            </div>
          ))}
        </div>
      )}

      {/* Monthly Leads BarChart */}
      <div className="glass-card p-8 flex flex-col gap-6">
        <div>
          <h2 className="text-lg font-serif text-charcoal dark:text-warm-white mb-1">Monthly Leads</h2>
          <p className="text-stone-grey text-xs">Lead enquiries per month for the current year.</p>
        </div>

        {loading ? (
          <Skeleton className="h-[300px] w-full" />
        ) : (
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-gray-200 dark:text-zinc-800/80" vertical={false} />
                <XAxis dataKey="month" stroke="#8E8D8A" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="#8E8D8A" fontSize={10} tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip
                  cursor={{ fill: 'rgba(212,175,55,0.05)' }}
                  contentStyle={{ backgroundColor: '#121212', borderColor: '#D4AF37', borderRadius: '12px', color: '#fff' }}
                  labelStyle={{ color: '#D4AF37', fontSize: '11px', fontFamily: 'serif' }}
                  itemStyle={{ color: '#fff', fontSize: '11px' }}
                />
                <Bar dataKey="count" name="Leads" fill="#D4AF37" radius={[4, 4, 0, 0]} maxBarSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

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

        {error && (
          <p className="text-red-400 text-xs">{error}</p>
        )}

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
                      {(lead.serviceType ?? lead.type ?? '—').replace(/-/g, ' ')}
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
