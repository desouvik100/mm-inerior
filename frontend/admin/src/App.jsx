import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import ProtectedRoute from './components/ProtectedRoute';
import { AxiosInterceptor } from './lib/axios';

// Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Leads from './pages/Leads';
import WhatsAppLeads from './pages/WhatsAppLeads';
import Services from './pages/Services';
import Projects from './pages/Projects';

import Gallery from './pages/Gallery';
import Testimonials from './pages/Testimonials';
import CMS from './pages/CMS';
import Settings from './pages/Settings';

import SiteVisits from './pages/SiteVisits';

// Global dashboard layout container
function DashboardLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

  return (
    <div className="flex min-h-screen bg-[#FDFBF7] text-charcoal dark:bg-matte-black dark:text-warm-white transition-colors duration-300">
      {/* Sidebar */}


      <Sidebar isOpen={sidebarOpen} toggleSidebar={toggleSidebar} />
      
      {/* Right Content Column */}
      <div className="flex-grow flex flex-col min-w-0">
        <Header toggleSidebar={toggleSidebar} />
        
        <main className="flex-grow p-6 md:p-10 overflow-y-auto">
          {children}
        </main>
      </div>
      
      {/* Mobile Drawer Overlay */}
      {sidebarOpen && (
        <div 
          onClick={toggleSidebar}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-20 lg:hidden"
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AxiosInterceptor>
        <Routes>
          {/* Authentication Route */}
          <Route path="/login" element={<Login />} />

          {/* Protected Dashboard Routes */}
          <Route element={<ProtectedRoute />}>
            <Route path="/" element={<DashboardLayout><Dashboard /></DashboardLayout>} />
            <Route path="/leads" element={<DashboardLayout><Leads /></DashboardLayout>} />
            <Route path="/whatsapp-leads" element={<DashboardLayout><WhatsAppLeads /></DashboardLayout>} />
            <Route path="/site-visits" element={<DashboardLayout><SiteVisits /></DashboardLayout>} />
            <Route path="/services" element={<DashboardLayout><Services /></DashboardLayout>} />
            <Route path="/projects" element={<DashboardLayout><Projects /></DashboardLayout>} />
            <Route path="/gallery" element={<DashboardLayout><Gallery /></DashboardLayout>} />
            <Route path="/testimonials" element={<DashboardLayout><Testimonials /></DashboardLayout>} />
            <Route path="/cms" element={<DashboardLayout><CMS /></DashboardLayout>} />
            <Route path="/settings" element={<DashboardLayout><Settings /></DashboardLayout>} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AxiosInterceptor>
    </BrowserRouter>
  );
}
