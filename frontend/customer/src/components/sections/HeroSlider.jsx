import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import useSettings from '../../hooks/useSettings';
import SkeletonLoader from '../common/SkeletonLoader';
import { Sparkles, ChevronLeft, ChevronRight } from '../Icons';

const FALLBACK_SLIDES = [
  {
    imageUrl: 'https://images.unsplash.com/photo-1618219908412-a29a1bb7b86e?w=1920&q=85',
    title: 'Bespoke Architectural Living',
    subtitle: 'Where uncompromising craftsmanship meets high-end sensory environments.',
  },
  {
    imageUrl: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1920&q=85',
    title: 'Timeless Luxury Spaces',
    subtitle: 'Curating materials, deliberate light, and custom geometries for refined living.',
  },
  {
    imageUrl: 'https://images.unsplash.com/photo-1600210491892-03d54079dc72?w=1920&q=85',
    title: 'Elegance In Every Detail',
    subtitle: 'Crafting spaces that capture personal narratives and timeless design values.',
  },
];

const SLIDE_INTERVAL_MS = 6000;

export default function HeroSlider() {
  const { data: settings, loading } = useSettings();
  const [currentIndex, setCurrentIndex] = useState(0);

  const slides =
    Array.isArray(settings?.heroSlides) && settings.heroSlides.length >= 1
      ? settings.heroSlides
      : FALLBACK_SLIDES;

  const goToNext = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % slides.length);
  }, [slides.length]);

  const goToPrev = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + slides.length) % slides.length);
  }, [slides.length]);

  const goToSlide = useCallback((index) => {
    setCurrentIndex(index);
  }, []);

  useEffect(() => {
    if (loading) return;
    const timer = setInterval(goToNext, SLIDE_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [goToNext, loading]);

  if (loading) {
    return <SkeletonLoader variant="hero" />;
  }

  const currentSlide = slides[currentIndex];

  return (
    <section
      className="relative w-full overflow-hidden bg-matte-black"
      style={{ height: 'calc(100svh - 80px)', minHeight: '560px' }}
      aria-label="Hero Showcase"
    >
      {/* LAYER 0 — Background image */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.img
            key={currentIndex}
            src={currentSlide.imageUrl}
            alt=""
            aria-hidden="true"
            initial={{ opacity: 0, scale: 1.08 }}
            animate={{ opacity: 1, scale: 1.02 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.5, ease: 'easeOut' }}
            className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none select-none"
          />
        </AnimatePresence>
      </div>

      {/* LAYER 1 — Dark gradient overlay */}
      <div
        className="absolute inset-0 z-[1] pointer-events-none"
        style={{
          background:
            'linear-gradient(to bottom, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0.30) 40%, rgba(0,0,0,0.72) 100%)',
        }}
      />

      {/* LAYER 10 — Decorative glow orbs */}
      <div className="absolute inset-0 z-10 pointer-events-none overflow-hidden" aria-hidden="true">
        <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-soft-gold/5 blur-[120px] animate-pulse" />
        <div className="absolute -bottom-32 -left-32 w-96 h-96 rounded-full bg-soft-gold/5 blur-[120px] animate-pulse" />
      </div>

      {/* LAYER 20 — Hero text content, NO glass card, centered over image */}
      <div
        className="absolute inset-x-0 z-20 flex items-center justify-center px-6 sm:px-12"
        style={{ top: '50%', transform: 'translateY(calc(-50% - 40px))' }}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={`hero-content-${currentIndex}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-center text-center w-full max-w-3xl"
          >
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1, duration: 0.5 }}
              className="inline-flex items-center gap-2 px-4 py-1.5 mb-6 rounded-full bg-white/10 border border-white/20 text-soft-gold text-[10px] tracking-[0.25em] uppercase font-sans backdrop-blur-sm"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Bespoke Design Atelier</span>
            </motion.div>

            {/* Title */}
            {currentSlide.title && (
              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-serif text-white tracking-tight leading-[1.1] mb-5 font-bold"
                style={{ textShadow: '0 2px 24px rgba(0,0,0,0.7)' }}>
                {currentSlide.title}
              </h1>
            )}

            {/* Subtitle */}
            {currentSlide.subtitle && (
              <p className="text-sm sm:text-base md:text-lg text-white/85 font-sans font-light tracking-wide max-w-xl leading-relaxed mb-8"
                style={{ textShadow: '0 1px 12px rgba(0,0,0,0.7)' }}>
                {currentSlide.subtitle}
              </p>
            )}

            {/* CTA Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className="flex flex-col sm:flex-row items-center gap-4 w-full justify-center"
            >
              <Link
                to="/projects"
                className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-soft-gold text-matte-black text-xs tracking-widest uppercase font-sans font-bold shadow-[0_4px_20px_rgba(212,175,55,0.4)] hover:shadow-[0_12px_30px_rgba(212,175,55,0.5)] hover:scale-105 transition-all duration-300 flex items-center justify-center gap-2 group"
              >
                <span>Discover Portfolio</span>
                <span className="group-hover:translate-x-1 transition-transform duration-300">→</span>
              </Link>
              <Link
                to="/get-quote"
                className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-white/10 backdrop-blur-sm hover:bg-white/20 text-white border border-white/30 hover:border-white/60 text-xs tracking-widest uppercase font-sans font-bold hover:scale-105 transition-all duration-300 flex items-center justify-center"
              >
                <span>Consult An Architect</span>
              </Link>
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* LAYER 30 — Left arrow */}
      <button
        onClick={goToPrev}
        className="absolute left-4 md:left-6 top-1/2 -translate-y-1/2 z-30 hidden md:flex items-center justify-center w-11 h-11 rounded-full border border-white/15 bg-black/25 text-white hover:bg-white/15 hover:border-white/35 transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
        aria-label="Previous slide"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>

      {/* LAYER 30 — Right arrow */}
      <button
        onClick={goToNext}
        className="absolute right-4 md:right-6 top-1/2 -translate-y-1/2 z-30 hidden md:flex items-center justify-center w-11 h-11 rounded-full border border-white/15 bg-black/25 text-white hover:bg-white/15 hover:border-white/35 transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
        aria-label="Next slide"
      >
        <ChevronRight className="w-5 h-5" />
      </button>

      {/* LAYER 30 — Scroll indicator */}
      <div
        className="absolute bottom-8 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center gap-2 select-none pointer-events-none"
        aria-hidden="true"
      >
        <span className="text-[10px] text-white/40 tracking-[0.3em] uppercase font-sans">Scroll</span>
        <div className="w-5 h-8 border-2 border-white/25 rounded-full flex justify-center pt-1.5">
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ repeat: Infinity, duration: 1.5, ease: 'easeInOut' }}
            className="w-1 h-1.5 rounded-full bg-soft-gold"
          />
        </div>
      </div>

      {/* LAYER 30 — Dot indicators */}
      <div
        className="absolute bottom-8 right-6 md:right-10 z-30 flex items-center gap-2.5"
        role="tablist"
        aria-label="Slide indicators"
      >
        {slides.map((_, index) => (
          <button
            key={index}
            role="tab"
            aria-selected={index === currentIndex}
            aria-label={`Go to slide ${index + 1}`}
            onClick={() => goToSlide(index)}
            className={`h-1.5 transition-all duration-500 rounded-full focus:outline-none ${
              index === currentIndex
                ? 'w-8 bg-soft-gold'
                : 'w-1.5 bg-white/30 hover:bg-white/60'
            }`}
          />
        ))}
      </div>
    </section>
  );
}
