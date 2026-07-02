import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Sparkles, Sun, Moon } from './Icons';
import { useTheme } from '../context/ThemeContext';

const NAV_LINKS = [
  { path: '/', label: 'Home' },
  { path: '/about', label: 'About' },
  { path: '/services', label: 'Services' },
  { path: '/gallery', label: 'Gallery' },
  { path: '/projects', label: 'Projects' },
  { path: '/testimonials', label: 'Testimonials' },
  { path: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const { isDark, toggleTheme } = useTheme();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close drawer on route change
  useEffect(() => {
    setIsOpen(false);
  }, [location]);

  // Prevent body scroll when drawer is open
  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  const isActive = (path) =>
    path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);

  return (
    <>
      {/* ── Sticky glassmorphism header ── */}
      <motion.nav
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.7, ease: 'easeOut' }}
        className={`sticky top-0 z-40 transition-all duration-500 ${
          scrolled
            ? 'shadow-[0_4px_30px_rgba(0,0,0,0.03)] dark:shadow-[0_4px_30px_rgba(0,0,0,0.6)] border-b border-gray-200/50 dark:border-zinc-800/80 bg-white/90 dark:bg-matte-black/90'
            : 'border-b border-transparent bg-white/70 dark:bg-matte-black/40'
        } backdrop-blur-md`}
      >
        <div className="max-w-7xl mx-auto px-6 md:px-12 h-20 flex items-center justify-between">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <span className="font-serif text-2xl font-black tracking-[0.2em] text-charcoal dark:text-warm-white group-hover:text-soft-gold transition-colors duration-300">
              MM{' '}
              <span className="font-sans font-light tracking-[0.1em] text-stone-grey group-hover:text-charcoal dark:group-hover:text-warm-white transition-colors duration-300">
                INTERIOR
              </span>
            </span>
          </Link>

          {/* Desktop nav links */}
          <nav className="hidden lg:flex items-center gap-6 xl:gap-9" aria-label="Primary navigation">
            {NAV_LINKS.map((link) => {
              const active = isActive(link.path);
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`relative text-xs tracking-[0.2em] uppercase transition-colors duration-300 font-sans font-semibold ${
                    active
                      ? 'text-soft-gold'
                      : 'text-charcoal/70 dark:text-warm-white/70 hover:text-soft-gold dark:hover:text-soft-gold'
                  }`}
                >
                  {link.label}
                  {active && (
                    <motion.span
                      layoutId="activeNavIndicator"
                      className="absolute left-0 bottom-[-6px] w-full h-[2px] bg-soft-gold"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right-side controls */}
          <div className="flex items-center gap-4">

            {/* Dark mode toggle */}
            <button
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="p-2.5 rounded-full text-charcoal/70 dark:text-warm-white/60 hover:text-soft-gold dark:hover:text-soft-gold hover:bg-gray-100/50 dark:hover:bg-zinc-800/40 transition-colors duration-300"
            >
              {isDark ? <Sun className="w-4.5 h-4.5" /> : <Moon className="w-4.5 h-4.5" />}
            </button>

            {/* Get Quote CTA – desktop */}
            <Link
              to="/get-quote"
              className="hidden lg:inline-flex items-center gap-2 px-6 py-2.5 rounded-full border border-soft-gold text-soft-gold text-[10px] tracking-widest uppercase font-sans font-bold overflow-hidden relative group transition-all duration-500 hover:text-white dark:hover:text-matte-black"
            >
              <span className="absolute inset-0 bg-soft-gold w-0 transition-all duration-500 group-hover:w-full -z-10" />
              <Sparkles className="w-4 h-4 group-hover:rotate-12 transition-transform duration-300" />
              <span>Get Quote</span>
            </Link>

            {/* Hamburger – mobile only */}
            <button
              onClick={() => setIsOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              aria-expanded={isOpen}
              aria-controls="mobile-drawer"
              className="lg:hidden p-2.5 rounded-xl text-charcoal dark:text-warm-white hover:text-soft-gold dark:hover:text-soft-gold hover:bg-gray-100 dark:hover:bg-zinc-800/50 transition-all duration-300"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </motion.nav>

      {/* ── Mobile slide-in drawer ── */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              key="backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 z-[80] bg-black/50 backdrop-blur-sm lg:hidden"
              aria-hidden="true"
            />

            {/* Drawer panel – slides in from right */}
            <motion.div
              id="mobile-drawer"
              key="drawer"
              role="dialog"
              aria-modal="true"
              aria-label="Navigation menu"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="fixed top-0 right-0 h-full w-72 max-w-full z-[90] lg:hidden
                         bg-white/95 dark:bg-zinc-950/95 backdrop-blur-xl
                         border-l border-gray-200/50 dark:border-zinc-800/80
                         flex flex-col shadow-2xl"
            >
              {/* Drawer header */}
              <div className="flex items-center justify-between px-6 h-20 border-b border-gray-200/50 dark:border-zinc-800/80">
                <span className="font-serif text-xl font-extrabold tracking-widest text-charcoal dark:text-warm-white">
                  MM <span className="font-sans font-light text-stone-grey">INTERIOR</span>
                </span>
                <button
                  onClick={() => setIsOpen(false)}
                  aria-label="Close navigation menu"
                  className="p-2 rounded-xl text-stone-grey hover:text-soft-gold dark:hover:text-soft-gold transition-colors duration-200"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Drawer links */}
              <nav className="flex flex-col gap-1 px-4 py-6 flex-grow overflow-y-auto" aria-label="Mobile navigation">
                {NAV_LINKS.map((link, idx) => {
                  const active = isActive(link.path);
                  return (
                    <motion.div
                      key={link.path}
                      initial={{ opacity: 0, x: 24 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.05, duration: 0.25 }}
                    >
                      <Link
                        to={link.path}
                        onClick={() => setIsOpen(false)}
                        className={`flex items-center px-4 py-3 rounded-lg text-sm font-sans font-semibold tracking-wider uppercase transition-colors duration-200 ${
                          active
                            ? 'text-soft-gold bg-soft-gold/10 font-bold'
                            : 'text-charcoal/80 dark:text-warm-white/70 hover:text-soft-gold dark:hover:text-soft-gold hover:bg-gray-100/50 dark:hover:bg-zinc-800/40'
                        }`}
                      >
                        {link.label}
                      </Link>
                    </motion.div>
                  );
                })}
              </nav>

              {/* Drawer footer – Get Quote CTA */}
              <div className="px-6 py-6 border-t border-gray-200/50 dark:border-zinc-800/80">
                <Link
                  to="/get-quote"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-center gap-2 w-full py-3.5 rounded-full bg-soft-gold text-white dark:text-matte-black text-xs tracking-widest uppercase font-sans font-bold hover:bg-soft-gold-hover transition-colors duration-300 shadow-[0_4px_15px_rgba(212,175,55,0.25)]"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Get Quote</span>
                </Link>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
