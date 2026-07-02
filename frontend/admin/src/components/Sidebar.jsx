import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  Users, 
  Layers, 
  Image, 
  FileText, 
  Settings, 
  LogOut, 
  CheckSquare, 
  ChevronDown 
} from './Icons';

// WhatsApp icon for sidebar
const WhatsAppIcon = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
  </svg>
);

// Calendar icon for site visits
const CalendarIcon = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
  </svg>
);

const SIDEBAR_ITEMS = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/leads', label: 'Leads Inbox', icon: Users },
  { path: '/whatsapp-leads', label: 'WhatsApp Leads', icon: WhatsAppIcon },
  { path: '/site-visits', label: 'Site Visits', icon: CalendarIcon },
  { path: '/services', label: 'Services CMS', icon: Layers },
  { path: '/projects', label: 'Projects CMS', icon: CheckSquare },
  { path: '/gallery', label: 'Gallery CMS', icon: Image },
  { path: '/testimonials', label: 'Testimonials', icon: FileText },
  { path: '/cms', label: 'CMS Settings', icon: Settings },
  { path: '/settings', label: 'Admin Settings', icon: Settings }
];

export default function Sidebar({ isOpen, toggleSidebar }) {
  const { admin, logout } = useAuth();

  const handleLogout = () => {
    logout();
  };

  return (
    <aside className={`fixed lg:sticky top-0 left-0 h-screen w-64 glass-sidebar z-30 flex flex-col justify-between p-6 transition-transform duration-300 lg:translate-x-0 ${
      isOpen ? 'translate-x-0' : '-translate-x-full'
    }`}>
      {/* Upper Logo / Profile */}
      <div className="flex flex-col gap-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-serif text-xl font-bold tracking-widest text-charcoal dark:text-warm-white">
              MM <span className="font-sans font-light text-stone-grey text-sm">PORTAL</span>
            </span>
          </div>
        </div>

        {/* User profile */}
        {admin && (
          <div className="flex items-center gap-3 p-3 rounded-xl bg-black/5 dark:bg-warm-white/5 border border-gray-200/60 dark:border-warm-white/10 transition-colors duration-300">
            <img 
              src={admin.profileImage || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=100'} 
              alt={admin.name} 
              className="w-10 h-10 rounded-full object-cover border border-black/10 dark:border-warm-white/15"
            />
            <div className="overflow-hidden">
              <p className="text-xs font-semibold text-charcoal dark:text-warm-white truncate">{admin.name}</p>
              <span className="text-[10px] text-stone-grey uppercase tracking-wider font-sans">Principal</span>
            </div>
          </div>
        )}

        {/* Links List */}
        <nav className="flex flex-col gap-1.5 font-sans">
          {SIDEBAR_ITEMS.map(item => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `
                flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs uppercase tracking-widest transition-all duration-300 ${
                  isActive 
                    ? 'bg-soft-gold text-matte-black font-bold shadow-[0_4px_12px_rgba(212,175,55,0.2)]' 
                    : 'text-stone-grey hover:text-charcoal dark:hover:text-warm-white hover:bg-black/5 dark:hover:bg-warm-white/5'
                }
              `}
            >
              <item.icon className="w-4 h-4" />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      {/* Logout button lower */}
      <button
        onClick={handleLogout}
        className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs uppercase tracking-widest text-red-500 hover:bg-red-500/10 dark:text-red-400 dark:hover:bg-red-950/20 hover:text-red-600 dark:hover:text-red-300 transition-colors duration-300 font-sans mt-auto"
      >
        <LogOut className="w-4 h-4" />
        <span>Logout Session</span>
      </button>
    </aside>
  );
}
