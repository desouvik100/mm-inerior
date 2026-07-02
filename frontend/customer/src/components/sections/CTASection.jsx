import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

/**
 * CTASection — full-width Call-to-Action section with a glassmorphism card.
 *
 * Features a dark gradient background, centered headline, subtext, and a
 * prominent "Get a Free Quote" button that navigates to /get-quote.
 *
 * Requirements: 3.9, 23.6
 */
export default function CTASection() {
  return (
    <section
      className="relative py-24 px-6 overflow-hidden bg-gradient-to-br from-matte-black via-luxury-black to-gray-900"
      aria-labelledby="cta-heading"
    >
      {/* Decorative background orbs */}
      <div
        className="absolute inset-0 pointer-events-none"
        aria-hidden="true"
      >
        <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-soft-gold/10 blur-3xl" />
        <div className="absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-soft-gold/10 blur-3xl" />
      </div>

      {/* Glassmorphism card */}
      <motion.div
        initial={{ opacity: 0, y: 32 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-80px' }}
        transition={{ duration: 0.55, ease: 'easeOut' }}
        className="relative z-10 max-w-3xl mx-auto text-center
                   glass-panel border-white/10 rounded-3xl
                   px-8 py-14 md:px-16 md:py-20
                   shadow-[0_24px_80px_rgba(0,0,0,0.5)]"
      >
        {/* Eyebrow label */}
        <span className="inline-block mb-4 font-sans text-xs font-bold tracking-[0.25em] uppercase text-soft-gold">
          Start Your Project Today
        </span>

        {/* Headline */}
        <h2
          id="cta-heading"
          className="font-serif text-4xl md:text-5xl font-bold text-white leading-tight mb-5"
        >
          Ready to Transform Your Space?
        </h2>

        {/* Subtext */}
        <p className="font-sans text-sm sm:text-base font-light text-white/80 leading-relaxed max-w-xl mx-auto mb-10">
          Let our expert designers turn your vision into a stunning reality.
          Share your ideas and get a personalised quote — completely free.
        </p>

        {/* CTA button */}
        <Link
          to="/get-quote"
          className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full
                     bg-soft-gold text-matte-black font-sans font-bold text-xs tracking-widest uppercase
                     shadow-[0_4px_15px_rgba(212,175,55,0.25)] hover:shadow-[0_12px_30px_rgba(212,175,55,0.45)]
                     focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-soft-gold
                     transition-all duration-300 hover:scale-105"
          aria-label="Get a free interior design quote"
        >
          <span>Get a Free Quote</span>
          {/* Arrow icon */}
          <span className="text-base font-sans leading-none">→</span>
        </Link>
      </motion.div>
    </section>
  );
}
