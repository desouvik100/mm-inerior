import React, { Suspense } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import Layout from './components/Layout';

// Lazy-loaded page components
const HomePage           = React.lazy(() => import('./pages/Home'));
const AboutPage          = React.lazy(() => import('./pages/About'));
const ServicesListPage   = React.lazy(() => import('./pages/Services'));
const ServiceDetailPage  = React.lazy(() => import('./pages/ServiceDetails'));
const GalleryPage        = React.lazy(() => import('./pages/Gallery'));
const ProjectsListPage   = React.lazy(() => import('./pages/Projects'));
const ProjectDetailPage  = React.lazy(() => import('./pages/ProjectDetails'));
const TestimonialsPage   = React.lazy(() => import('./pages/Testimonials'));
const ContactPage        = React.lazy(() => import('./pages/Contact'));
const QuotationPage      = React.lazy(() => import('./pages/GetQuote'));
const NotFoundPage       = React.lazy(() => import('./pages/NotFoundPage'));

// Page transition variants — total animation time stays under 600ms
const pageVariants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.4 } },
  exit:    { opacity: 0, y: -20, transition: { duration: 0.3 } },
};

function PageWrapper({ children }) {
  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      {children}
    </motion.div>
  );
}

// Inner component so useLocation can be called inside BrowserRouter
function AnimatedRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route element={<Layout />}>
          <Route
            path="/"
            element={
              <Suspense fallback={<div className="p-8 text-center">Loading…</div>}>
                <PageWrapper><HomePage /></PageWrapper>
              </Suspense>
            }
          />
          <Route
            path="/about"
            element={
              <Suspense fallback={<div className="p-8 text-center">Loading…</div>}>
                <PageWrapper><AboutPage /></PageWrapper>
              </Suspense>
            }
          />
          <Route
            path="/services"
            element={
              <Suspense fallback={<div className="p-8 text-center">Loading…</div>}>
                <PageWrapper><ServicesListPage /></PageWrapper>
              </Suspense>
            }
          />
          <Route
            path="/services/:slug"
            element={
              <Suspense fallback={<div className="p-8 text-center">Loading…</div>}>
                <PageWrapper><ServiceDetailPage /></PageWrapper>
              </Suspense>
            }
          />
          <Route
            path="/gallery"
            element={
              <Suspense fallback={<div className="p-8 text-center">Loading…</div>}>
                <PageWrapper><GalleryPage /></PageWrapper>
              </Suspense>
            }
          />
          <Route
            path="/projects"
            element={
              <Suspense fallback={<div className="p-8 text-center">Loading…</div>}>
                <PageWrapper><ProjectsListPage /></PageWrapper>
              </Suspense>
            }
          />
          <Route
            path="/projects/:id"
            element={
              <Suspense fallback={<div className="p-8 text-center">Loading…</div>}>
                <PageWrapper><ProjectDetailPage /></PageWrapper>
              </Suspense>
            }
          />
          <Route
            path="/testimonials"
            element={
              <Suspense fallback={<div className="p-8 text-center">Loading…</div>}>
                <PageWrapper><TestimonialsPage /></PageWrapper>
              </Suspense>
            }
          />
          <Route
            path="/contact"
            element={
              <Suspense fallback={<div className="p-8 text-center">Loading…</div>}>
                <PageWrapper><ContactPage /></PageWrapper>
              </Suspense>
            }
          />
          <Route
            path="/get-quote"
            element={
              <Suspense fallback={<div className="p-8 text-center">Loading…</div>}>
                <PageWrapper><QuotationPage /></PageWrapper>
              </Suspense>
            }
          />
          <Route
            path="*"
            element={
              <Suspense fallback={<div className="p-8 text-center">Loading…</div>}>
                <PageWrapper><NotFoundPage /></PageWrapper>
              </Suspense>
            }
          />
        </Route>
      </Routes>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AnimatedRoutes />
    </BrowserRouter>
  );
}
