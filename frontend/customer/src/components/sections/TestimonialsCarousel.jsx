import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useTestimonials from '../../hooks/useTestimonials';
import SkeletonLoader from '../common/SkeletonLoader';
import TestimonialCard from '../common/TestimonialCard';
import { ChevronLeft, ChevronRight, Sparkles } from '../Icons';

const AUTO_ADVANCE_INTERVAL = 6000;

export default function TestimonialsCarousel() {
  const { data, loading } = useTestimonials();
  const [activeIndex, setActiveIndex] = useState(0);

  const testimonials = (Array.isArray(data) ? data : []).slice(0, 3);
  const count = testimonials.length;

  const prev = useCallback(() => {
    setActiveIndex((i) => (i - 1 + count) % count);
  }, [count]);

  const next = useCallback(() => {
    setActiveIndex((i) => (i + 1) % count);
  }, [count]);

  useEffect(() => {
    if (loading || count <= 1) return;
    const timer = setInterval(next, AUTO_ADVANCE_INTERVAL);
    return () => clearInterval(timer);
  }, [loading, count, next]);

  useEffect(() => {
    setActiveIndex(0);
  }, [count]);

  return (
    <section
      className="py-24 px-6 md:px-12 bg-warm-white dark:bg-matte-black"
      aria-label="Client Reviews"
    >
      <div className="max-w-4xl mx-auto">
        {/* Section heading */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gray-200/50 dark:bg-warm-white/5 border border-gray-300/30 dark:border-warm-white/10 text-soft-gold text-xs tracking-widest uppercase font-sans mb-4 font-bold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Testimonials</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-serif font-bold text-charcoal dark:text-warm-white leading-tight">
            What Our Clients Say
          </h2>
        </div>

        {/* Skeleton while loading */}
        {loading && (
          <div className="max-w-2xl mx-auto">
            <SkeletonLoader variant="card" count={1} />
          </div>
        )}

        {/* Carousel */}
        {!loading && count > 0 && (
          <div className="relative px-2">
            {/* Slide Box */}
            <div
              className="overflow-hidden"
              role="region"
              aria-roledescription="carousel"
              aria-label="Customer testimonials"
            >
              <div
                className="flex transition-transform duration-500 ease-in-out"
                style={{ transform: `translateX(-${activeIndex * 100}%)` }}
              >
                {testimonials.map((testimonial, idx) => (
                  <div
                    key={testimonial._id}
                    className="w-full flex-shrink-0 px-2"
                    role="group"
                    aria-roledescription="slide"
                    aria-label={`Testimonial ${idx + 1} of ${count}`}
                    aria-hidden={idx !== activeIndex}
                  >
                    <TestimonialCard {...testimonial} />
                  </div>
                ))}
              </div>
            </div>

            {/* Prev / Next buttons */}
            {count > 1 && (
              <>
                <button
                  onClick={prev}
                  aria-label="Previous testimonial"
                  className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 md:-translate-x-12
                             w-12 h-12 flex items-center justify-center rounded-full
                             bg-white dark:bg-zinc-900 shadow-md border border-gray-200/50 dark:border-zinc-800/80
                             text-charcoal/80 dark:text-warm-white/80 hover:text-soft-gold dark:hover:text-soft-gold
                             transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-soft-gold"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  onClick={next}
                  aria-label="Next testimonial"
                  className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 md:translate-x-12
                             w-12 h-12 flex items-center justify-center rounded-full
                             bg-white dark:bg-zinc-900 shadow-md border border-gray-200/50 dark:border-zinc-800/80
                             text-charcoal/80 dark:text-warm-white/80 hover:text-soft-gold dark:hover:text-soft-gold
                             transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-soft-gold"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}

            {/* Dot indicators */}
            {count > 1 && (
              <div className="flex justify-center gap-2.5 mt-10" role="tablist" aria-label="Testimonial slides">
                {testimonials.map((_, idx) => (
                  <button
                    key={idx}
                    role="tab"
                    aria-selected={idx === activeIndex}
                    aria-label={`Go to testimonial ${idx + 1}`}
                    onClick={() => setActiveIndex(idx)}
                    className={`h-1.5 transition-all duration-500 rounded-full focus:outline-none ${
                      idx === activeIndex
                        ? 'w-8 bg-soft-gold'
                        : 'w-1.5 bg-gray-300 dark:bg-zinc-700 hover:bg-soft-gold/60'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Empty state */}
        {!loading && count === 0 && (
          <p className="text-center text-stone-grey text-sm">
            No testimonials available yet.
          </p>
        )}
      </div>
    </section>
  );
}

