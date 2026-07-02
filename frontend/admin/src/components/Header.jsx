import React from 'react';
import { useLocation } from 'react-router-dom';
import { Menu } from './Icons';

export default function Header({ toggleSidebar }) {
  const location = useLocation();

  const getPageTitle = () => {
    switch (location.pathname) {
      case '/':
        return 'System Overview';
      case '/leads':
        return 'Leads Inbox';
      case '/services':
        return 'Services Catalog';
      case '/projects':
        return 'Projects Portfolio';
      case '/gallery':
        return 'Gallery Assets';
      case '/testimonials':
        return 'Client Reviews';
      case '/cms':
        return 'Global CMS';
      case '/settings':
        return 'Admin Settings';
      default:
        return 'Admin Portal';
    }
  };

  return (
    <header className="sticky top-0 z-20 w-full bg-white/75 dark:bg-matte-black/60 backdrop-blur-md border-b border-gray-200/50 dark:border-warm-white/10 px-6 py-4 flex items-center justify-between transition-all duration-300">
      {/* Page Title & Mobile Trigger */}
      <div className="flex items-center gap-4">
        <button 
          onClick={toggleSidebar}
          className="lg:hidden text-stone-grey hover:text-charcoal dark:hover:text-warm-white transition-colors"
          aria-label="Toggle Navigation Sidebar"
        >
          <Menu className="w-5 h-5" />
        </button>
        <h1 className="font-serif text-xl md:text-2xl text-charcoal dark:text-warm-white tracking-wide">
          {getPageTitle()}
        </h1>
      </div>

      {/* Profile quick stats or notifications */}
      <div className="flex items-center gap-4">
        <div className="hidden sm:flex items-center gap-2 px-3 py-1 bg-emerald-950/20 border border-emerald-500/20 rounded-full">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-[10px] text-emerald-400 uppercase tracking-widest font-sans font-semibold">
            Server Connected
          </span>
        </div>
      </div>
    </header>
  );
}
