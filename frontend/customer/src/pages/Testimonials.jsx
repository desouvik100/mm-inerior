import { motion } from 'framer-motion';
import MetaTags from '../components/common/MetaTags';
import TestimonialCard from '../components/common/TestimonialCard';
import SkeletonLoader from '../components/common/SkeletonLoader';
import useTestimonials from '../hooks/useTestimonials';

/**
 * TestimonialsPage — displays all client testimonials in a responsive grid.
 *
 * Data source : useTestimonials hook (GET /testimonials)
 * Sort order  : highest rating first (handled by the API)
 * Grid        : 3 columns desktop, 2 tablet, 1 mobile
 *
 * Requirements: 8.1, 8.2, 8.3
 */
export default function TestimonialsPage() {
  const { data: testimonials, loading, error } = useTestimonials();

  return (
    <>
      <MetaTags
        title="Client Testimonials | MM Interior"
        description="Read what our clients say about MM Interior's premium design services — real reviews from real homeowners and businesses."
      />

      <main className="py-20 max-w-7xl mx-auto px-6 md:px-12">
        {/* Page header */}
        <header className="text-center max-w-3xl mx-auto mb-20 mt-8">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="text-5xl md:text-7xl font-serif tracking-tight mb-6 text-charcoal dark:text-warm-white font-bold"
          >
            What Our Clients Say
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="text-stone-grey text-lg font-light leading-relaxed font-sans"
          >
            Honest feedback from homeowners, villa builders, and business owners
            who trusted MM Interior with their spaces.
          </motion.p>
        </header>

        {/* Loading state */}
        {loading && (
          <div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8"
            aria-busy="true"
            aria-label="Loading testimonials"
          >
            <SkeletonLoader variant="card" count={6} />
          </div>
        )}

        {/* Error state */}
        {!loading && error && (
          <p
            role="alert"
            className="text-center text-red-500 dark:text-red-400 py-12"
          >
            Unable to load testimonials. Please try again later.
          </p>
        )}

        {/* Empty state */}
        {!loading && !error && (!Array.isArray(testimonials) || testimonials.length === 0) && (
          <p className="text-center text-gray-500 dark:text-gray-400 py-12">
            No testimonials yet. Check back soon!
          </p>
        )}

        {/* Testimonials grid */}
        {!loading && !error && Array.isArray(testimonials) && testimonials.length > 0 && (
          <ul
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 list-none p-0"
            aria-label="Customer testimonials"
          >
            {testimonials.map((testimonial, idx) => (
              <motion.li
                key={testimonial._id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.04 }}
              >
                <TestimonialCard
                  customerName={testimonial.customerName}
                  rating={testimonial.rating}
                  reviewText={testimonial.reviewText}
                  customerImage={testimonial.customerImage}
                />
              </motion.li>
            ))}
          </ul>
        )}
      </main>
    </>
  );
}
