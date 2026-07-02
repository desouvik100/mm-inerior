import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import useSettings from '../../hooks/useSettings';
import SkeletonLoader from '../common/SkeletonLoader';

/**
 * ContactSection — homepage section displaying business contact details
 * (phone, email, address) pulled from the Settings document via useSettings.
 *
 * Shows text-line skeleton placeholders while settings are loading.
 * Each contact item links via tel: / mailto: / /contact as appropriate.
 *
 * Requirements: 3.11
 */

/** Phone icon */
function PhoneIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="w-5 h-5"
      aria-hidden="true"
    >
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.4 2 2 0 0 1 3.6 1.22h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.8a16 16 0 0 0 6.29 6.29l.96-.96a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" />
    </svg>
  );
}

/** Email / envelope icon */
function EmailIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="w-5 h-5"
      aria-hidden="true"
    >
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <polyline points="2,4 12,13 22,4" />
    </svg>
  );
}

/** Map-pin / address icon */
function AddressIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="w-5 h-5"
      aria-hidden="true"
    >
      <path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}

/** Single contact item with icon, label, and a clickable link */
function ContactItem({ icon, label, href, children }) {
  return (
    <div className="flex items-start gap-4">
      {/* Icon badge */}
      <span
        className="flex-shrink-0 flex items-center justify-center w-10 h-10 rounded-full
                   bg-soft-gold/10 text-soft-gold mt-0.5"
        aria-hidden="true"
      >
        {icon}
      </span>

      <div className="flex flex-col gap-0.5">
        <span className="font-sans text-xs font-semibold tracking-widest uppercase text-stone-grey">
          {label}
        </span>
        <a
          href={href}
          className="font-sans text-base font-light text-matte-black dark:text-warm-white
                     hover:text-soft-gold dark:hover:text-soft-gold transition-colors duration-200
                     focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-soft-gold"
        >
          {children}
        </a>
      </div>
    </div>
  );
}

/** Skeleton block shown while data is loading */
function ContactSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-busy="true" aria-label="Loading contact information">
      {[1, 2, 3].map((i) => (
        <div key={i} className="flex items-start gap-4">
          {/* Icon placeholder */}
          <div className="flex-shrink-0 w-10 h-10 rounded-full animate-pulse bg-gray-200 dark:bg-gray-700" />
          <div className="flex flex-col gap-2 flex-1">
            <SkeletonLoader variant="text-line" />
            <div className="w-3/4">
              <SkeletonLoader variant="text-line" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function ContactSection() {
  const { data: settings, loading } = useSettings();

  return (
    <section
      className="py-24 bg-warm-white dark:bg-matte-black"
      aria-labelledby="contact-section-heading"
    >
      <div className="max-w-7xl mx-auto px-6 md:px-12">

        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="flex flex-col items-center text-center gap-4 mb-16"
        >
          <span className="font-sans text-xs font-semibold tracking-[0.2em] uppercase text-soft-gold">
            Reach Out
          </span>
          <h2
            id="contact-section-heading"
            className="font-serif text-4xl md:text-5xl font-bold text-matte-black dark:text-warm-white leading-tight"
          >
            Contact Us
          </h2>
          <p className="font-sans text-base font-light text-stone-grey max-w-xl leading-relaxed">
            We'd love to hear from you. Whether you have a question, want to
            schedule a consultation, or are ready to get started — we're here.
          </p>
          {/* Decorative rule */}
          <div className="flex items-center gap-3 mt-2" aria-hidden="true">
            <div className="h-px w-12 bg-soft-gold/40" />
            <div className="w-2 h-2 rounded-full bg-soft-gold" />
            <div className="h-px w-12 bg-soft-gold/40" />
          </div>
        </motion.div>

        {/* Contact details card */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.5, delay: 0.1, ease: 'easeOut' }}
          className="max-w-xl mx-auto glass-panel border border-gray-200/50 dark:border-white/5
                     rounded-3xl p-10 shadow-[0_12px_40px_rgba(0,0,0,0.03)] dark:shadow-[0_12px_40px_rgba(0,0,0,0.3)]"
        >
          {loading ? (
            <ContactSkeleton />
          ) : (
            <div className="flex flex-col gap-8">
              {/* Phone */}
              {settings?.phone && (
                <ContactItem
                  icon={<PhoneIcon />}
                  label="Phone"
                  href={`tel:${settings.phone}`}
                >
                  {settings.phone}
                </ContactItem>
              )}

              {/* Email */}
              {settings?.email && (
                <ContactItem
                  icon={<EmailIcon />}
                  label="Email"
                  href={`mailto:${settings.email}`}
                >
                  {settings.email}
                </ContactItem>
              )}

              {/* Address */}
              {settings?.address && (
                <ContactItem
                  icon={<AddressIcon />}
                  label="Address"
                  href="/contact"
                >
                  {settings.address}
                </ContactItem>
              )}
            </div>
          )}

          {/* Link to full contact page */}
          <div className="mt-10 pt-8 border-t border-gray-200/50 dark:border-white/5 text-center">
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 font-sans text-xs font-bold tracking-widest uppercase
                         text-soft-gold hover:text-soft-gold-hover
                         focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-soft-gold
                         transition-colors duration-200"
              aria-label="Go to full contact page"
            >
              <span>Visit Full Contact Page</span>
              <span className="text-sm font-sans leading-none">→</span>
            </Link>
          </div>
        </motion.div>

      </div>
    </section>
  );
}
