import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { motion, AnimatePresence } from 'framer-motion';
import useSettings from '../hooks/useSettings';
import MetaTags from '../components/common/MetaTags';
import api from '../lib/axios';

const FALLBACK_MAPS_URL =
  'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3666.3126439575635!2d87.0235955753201!3d23.231707479027694!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x39f7af004d886b47%3A0x3a89869d2a64c006!2sM.m%20interior!5e0!3m2!1sen!2sin!4v1782484974822!5m2!1sen!2sin';

/* ─── Icons ─────────────────────────────────────────────────────────────── */

function PhoneIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"
      className="w-5 h-5" aria-hidden="true">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.4 2 2 0 0 1 3.6 1.22h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.8a16 16 0 0 0 6.29 6.29l.96-.96a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" />
    </svg>
  );
}

function EmailIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"
      className="w-5 h-5" aria-hidden="true">
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <polyline points="2,4 12,13 22,4" />
    </svg>
  );
}

function CheckCircleIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"
      className="w-8 h-8" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <polyline points="9 12 11 14 15 10" />
    </svg>
  );
}

const inputClass =
  'w-full bg-white dark:bg-matte-black border border-gray-200 dark:border-warm-white/10 rounded-xl px-5 py-3 text-sm text-charcoal dark:text-warm-white placeholder-stone-grey/50 focus:outline-none focus:border-soft-gold/50 focus:ring-1 focus:ring-soft-gold/20 transition-all duration-200';
const inputErrorClass =
  'w-full bg-white dark:bg-matte-black border border-red-500/60 rounded-xl px-5 py-3 text-sm text-charcoal dark:text-warm-white placeholder-stone-grey/50 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500/20 transition-all duration-200';

function Field({ id, label, error, children }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id}
        className="text-[10px] uppercase tracking-widest text-stone-grey dark:text-stone-grey/80 font-sans font-semibold">
        {label} <span className="text-soft-gold" aria-hidden="true">*</span>
      </label>
      {children}
      <AnimatePresence>
        {error && (
          <motion.p id={`${id}-error`} role="alert"
            initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.2 }}
            className="text-[11px] font-sans text-red-500 dark:text-red-400 mt-0.5">
            {error.message}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

function ContactForm() {
  const [submitted, setSubmitted] = useState(false);
  const [apiError, setApiError] = useState('');

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } =
    useForm({ mode: 'onSubmit' });

  const onSubmit = async (data) => {
    setApiError('');
    try {
      await api.post('/leads', {
        name: data.name,
        phone: data.phone,
        email: data.email,
        description: data.message,
        type: 'contact',
      });
      setSubmitted(true);
      reset();
    } catch (err) {
      setApiError(
        err?.response?.data?.message || err?.message || 'Something went wrong. Please try again.'
      );
    }
  };

  if (submitted) {
    return (
      <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col items-center gap-6 py-16 text-center" role="status" aria-live="polite">
        <div className="w-16 h-16 rounded-full bg-soft-gold/10 border border-soft-gold/40 text-soft-gold flex items-center justify-center">
          <CheckCircleIcon />
        </div>
        <div>
          <h3 className="font-serif text-2xl text-charcoal dark:text-warm-white mb-2">Message Sent</h3>
          <p className="font-sans text-sm font-light text-stone-grey max-w-xs leading-relaxed">
            Thank you for reaching out. We'll get back to you as soon as possible.
          </p>
        </div>
        <button onClick={() => setSubmitted(false)}
          className="mt-2 px-6 py-2.5 rounded-full border border-soft-gold/40 text-soft-gold text-xs font-sans uppercase tracking-widest font-semibold hover:bg-soft-gold/10 transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-soft-gold">
          Send Another
        </button>
      </motion.div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate aria-label="Contact form" className="flex flex-col gap-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <Field id="contact-name" label="Your Name" error={errors.name}>
          <input id="contact-name" type="text" placeholder="e.g. Arjun Sharma"
            aria-required="true" aria-describedby={errors.name ? 'contact-name-error' : undefined}
            className={errors.name ? inputErrorClass : inputClass}
            {...register('name', { required: 'Name is required', minLength: { value: 2, message: 'Name must be at least 2 characters' } })} />
        </Field>
        <Field id="contact-phone" label="Phone Number" error={errors.phone}>
          <input id="contact-phone" type="text" placeholder="+91 99999 99999"
            aria-required="true" aria-describedby={errors.phone ? 'contact-phone-error' : undefined}
            className={errors.phone ? inputErrorClass : inputClass}
            {...register('phone', { required: 'Phone number is required', pattern: { value: /^[+\d][\d\s\-().]{6,19}$/, message: 'Enter a valid phone number' } })} />
        </Field>
      </div>

      <Field id="contact-email" label="Email Address" error={errors.email}>
        <input id="contact-email" type="email" placeholder="name@domain.com"
          aria-required="true" aria-describedby={errors.email ? 'contact-email-error' : undefined}
          className={errors.email ? inputErrorClass : inputClass}
          {...register('email', { required: 'Email is required', pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Enter a valid email address' } })} />
      </Field>

      <Field id="contact-message" label="Message" error={errors.message}>
        <textarea id="contact-message" rows={5} placeholder="Tell us about your project or inquiry…"
          aria-required="true" aria-describedby={errors.message ? 'contact-message-error' : undefined}
          className={`${errors.message ? inputErrorClass : inputClass} resize-none`}
          {...register('message', { required: 'Message is required', minLength: { value: 10, message: 'Message must be at least 10 characters' } })} />
      </Field>

      <AnimatePresence>
        {apiError && (
          <motion.p role="alert" aria-live="assertive"
            initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="text-sm font-sans text-red-500 dark:text-red-400 -mt-2">
            {apiError}
          </motion.p>
        )}
      </AnimatePresence>

      <button type="submit" disabled={isSubmitting}
        className="w-full py-4 bg-soft-gold hover:bg-soft-gold-hover disabled:opacity-60 disabled:cursor-not-allowed text-matte-black rounded-xl text-xs font-sans tracking-widest uppercase font-bold transition-all duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-soft-gold shadow-[0_4px_15px_rgba(212,175,55,0.25)]">
        {isSubmitting ? 'Sending…' : 'Send Message'}
      </button>
    </form>
  );
}

function ContactInfo({ settings }) {
  const mapsUrl = settings?.mapsEmbedUrl || FALLBACK_MAPS_URL;
  return (
    <div className="flex flex-col gap-8">
      {settings?.phone && (
        <div className="flex items-start gap-4">
          <span className="flex-shrink-0 flex items-center justify-center w-10 h-10 rounded-full bg-soft-gold/10 text-soft-gold">
            <PhoneIcon />
          </span>
          <div className="flex flex-col gap-0.5">
            <span className="font-sans text-xs font-semibold tracking-widest uppercase text-stone-grey">Phone</span>
            <a href={`tel:${settings.phone}`}
              className="font-sans text-base font-light text-charcoal dark:text-warm-white hover:text-soft-gold transition-colors duration-200">
              {settings.phone}
            </a>
          </div>
        </div>
      )}

      {settings?.email && (
        <div className="flex items-start gap-4">
          <span className="flex-shrink-0 flex items-center justify-center w-10 h-10 rounded-full bg-soft-gold/10 text-soft-gold">
            <EmailIcon />
          </span>
          <div className="flex flex-col gap-0.5">
            <span className="font-sans text-xs font-semibold tracking-widest uppercase text-stone-grey">Email</span>
            <a href={`mailto:${settings.email}`}
              className="font-sans text-base font-light text-charcoal dark:text-warm-white hover:text-soft-gold transition-colors duration-200">
              {settings.email}
            </a>
          </div>
        </div>
      )}

      <div className="mt-2">
        <iframe
          src={mapsUrl}
          title="Studio location on Google Maps"
          className="w-full h-64 rounded-2xl border border-gray-200/50 dark:border-warm-white/10 shadow-sm"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          aria-label="Google Maps showing studio location"
          allowFullScreen
        />
      </div>
    </div>
  );
}

export default function ContactPage() {
  const { data: settings, loading: settingsLoading } = useSettings();

  return (
    <>
      <MetaTags title="Contact Us | MM Interior" />
      <main className="py-20 max-w-7xl mx-auto px-6 md:px-12">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }} className="mb-16 text-center">
          <span className="font-sans text-xs font-semibold tracking-[0.2em] uppercase text-soft-gold block mb-4">
            Get In Touch
          </span>
          <h1 className="font-serif text-4xl md:text-6xl font-bold text-charcoal dark:text-warm-white leading-tight mb-4">
            Contact Us
          </h1>
          <p className="font-sans text-base font-light text-stone-grey max-w-xl mx-auto leading-relaxed">
            Have a project in mind or just want to say hello? Fill in the form and we'll be in touch shortly.
          </p>
          <div className="flex items-center justify-center gap-3 mt-6" aria-hidden="true">
            <div className="h-px w-12 bg-soft-gold/40" />
            <div className="w-2 h-2 rounded-full bg-soft-gold" />
            <div className="h-px w-12 bg-soft-gold/40" />
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-start">
          <motion.div initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.1, ease: 'easeOut' }}
            className="glass-panel rounded-3xl p-8 md:p-10 border border-gray-200/50 dark:border-warm-white/10">
            <h2 className="font-serif text-2xl text-soft-gold mb-1">Send a Message</h2>
            <p className="font-sans text-sm font-light text-stone-grey mb-8 leading-relaxed">
              All fields are required. We'll respond within 24 hours.
            </p>
            <ContactForm />
          </motion.div>

          <motion.div initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.15, ease: 'easeOut' }}
            className="flex flex-col gap-10">
            <div>
              <h2 className="font-serif text-2xl text-soft-gold mb-1">Contact Information</h2>
              <p className="font-sans text-sm font-light text-stone-grey mb-8 leading-relaxed">
                Reach us directly or find us on the map below.
              </p>
              {settingsLoading ? (
                <div className="flex flex-col gap-6" aria-busy="true">
                  {[1, 2].map((i) => (
                    <div key={i} className="flex items-start gap-4">
                      <div className="w-10 h-10 rounded-full animate-pulse bg-gray-200 dark:bg-white/10 flex-shrink-0" />
                      <div className="flex flex-col gap-2 flex-1">
                        <div className="h-3 w-16 rounded animate-pulse bg-gray-200 dark:bg-white/10" />
                        <div className="h-4 w-36 rounded animate-pulse bg-gray-200 dark:bg-white/10" />
                      </div>
                    </div>
                  ))}
                  <div className="w-full h-64 rounded-2xl animate-pulse bg-gray-200 dark:bg-white/10 mt-2" />
                </div>
              ) : (
                <ContactInfo settings={settings} />
              )}
            </div>
          </motion.div>
        </div>
      </main>
    </>
  );
}
