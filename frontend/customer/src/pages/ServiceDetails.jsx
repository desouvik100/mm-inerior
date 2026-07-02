import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import api from '../lib/axios';
import MetaTags from '../components/common/MetaTags';
import SkeletonLoader from '../components/common/SkeletonLoader';
import useSettings from '../hooks/useSettings';
import PremiumImage from '../components/common/PremiumImage';

/* --------------------------------------------------------------------------
 * Shared style tokens (mirror GetQuote.jsx conventions)
 * ------------------------------------------------------------------------*/
const inputClass =
  'w-full bg-white dark:bg-matte-black border border-gray-200 dark:border-warm-white/10 rounded-xl px-4 py-2.5 text-xs text-charcoal dark:text-warm-white placeholder-stone-grey focus:outline-none focus:border-soft-gold/50 transition-colors';
const inputErrorClass =
  'w-full bg-white dark:bg-matte-black border border-red-500/60 rounded-xl px-4 py-2.5 text-xs text-charcoal dark:text-warm-white placeholder-stone-grey focus:outline-none focus:border-red-500 transition-colors';
const labelClass =
  'text-[10px] uppercase tracking-wider text-stone-grey dark:text-stone-grey/80 font-sans font-semibold block mb-1.5';

/* --------------------------------------------------------------------------
 * ServiceInquiryForm  — Task 15.3
 *
 * Fields: Name (required), Phone (required), Email (required),
 *         Message (required), serviceType (hidden, pre-populated from slug)
 *
 * POST /api/v1/leads  { type: "contact", serviceType: slug, ...fields }
 * 201 → success banner
 * 422 / other errors → inline error display
 * ------------------------------------------------------------------------*/
function ServiceInquiryForm({ slug }) {
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ mode: 'onTouched' });

  const onSubmit = async (data) => {
    setSubmitError('');
    try {
      await api.post('/leads', {
        name: data.name,
        phone: data.phone,
        email: data.email,
        message: data.message,
        serviceType: slug,
        type: 'contact',
      });
      setSubmitSuccess(true);
      reset();
    } catch (err) {
      const status = err?.response?.status;
      if (status === 422) {
        // Surface server-side validation message if available
        const serverMsg =
          err?.response?.data?.message ||
          (Array.isArray(err?.response?.data?.errors) ? err.response.data.errors.map((e) => e.msg).join(', ') : '') ||
          'Please check your inputs and try again.';
        setSubmitError(serverMsg);
      } else {
        setSubmitError(
          err?.response?.data?.message || 'Something went wrong. Please try again.'
        );
      }
    }
  };

  if (submitSuccess) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center py-10"
        role="status"
        aria-live="polite"
      >
        <div className="w-12 h-12 bg-soft-gold/10 border border-soft-gold/40 text-soft-gold rounded-full flex items-center justify-center mx-auto mb-4">
          {/* checkmark */}
          <svg
            className="w-6 h-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h4 className="text-lg font-serif text-warm-white mb-2">Inquiry Received</h4>
        <p className="text-stone-grey text-xs font-sans font-light leading-relaxed">
          Our team will reach out to you within 2 business hours.
        </p>
        <button
          onClick={() => setSubmitSuccess(false)}
          className="mt-5 px-6 py-2 bg-soft-gold hover:bg-soft-gold-hover text-matte-black text-xs font-sans tracking-widest uppercase font-bold rounded-full transition-all"
        >
          Send Another
        </button>
      </motion.div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      aria-label="Service inquiry form"
      className="flex flex-col gap-4"
    >
      {/* Hidden serviceType */}
      <input type="hidden" value={slug} {...register('serviceType')} />

      {/* Name */}
      <div>
        <label htmlFor="inq-name" className={labelClass}>
          Full Name <span aria-hidden="true">*</span>
        </label>
        <input
          id="inq-name"
          type="text"
          placeholder="Your full name"
          aria-required="true"
          aria-describedby={errors.name ? 'inq-name-error' : undefined}
          className={errors.name ? inputErrorClass : inputClass}
          {...register('name', { required: 'Name is required' })}
        />
        {errors.name && (
          <p id="inq-name-error" role="alert" className="mt-1 text-[10px] text-red-400 font-sans">
            {errors.name.message}
          </p>
        )}
      </div>

      {/* Phone */}
      <div>
        <label htmlFor="inq-phone" className={labelClass}>
          Phone Number <span aria-hidden="true">*</span>
        </label>
        <input
          id="inq-phone"
          type="tel"
          placeholder="+91 99999 99999"
          aria-required="true"
          aria-describedby={errors.phone ? 'inq-phone-error' : undefined}
          className={errors.phone ? inputErrorClass : inputClass}
          {...register('phone', { required: 'Phone number is required' })}
        />
        {errors.phone && (
          <p id="inq-phone-error" role="alert" className="mt-1 text-[10px] text-red-400 font-sans">
            {errors.phone.message}
          </p>
        )}
      </div>

      {/* Email */}
      <div>
        <label htmlFor="inq-email" className={labelClass}>
          Email Address <span aria-hidden="true">*</span>
        </label>
        <input
          id="inq-email"
          type="email"
          placeholder="name@domain.com"
          aria-required="true"
          aria-describedby={errors.email ? 'inq-email-error' : undefined}
          className={errors.email ? inputErrorClass : inputClass}
          {...register('email', {
            required: 'Email is required',
            pattern: {
              value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
              message: 'Enter a valid email address',
            },
          })}
        />
        {errors.email && (
          <p id="inq-email-error" role="alert" className="mt-1 text-[10px] text-red-400 font-sans">
            {errors.email.message}
          </p>
        )}
      </div>

      {/* Message */}
      <div>
        <label htmlFor="inq-message" className={labelClass}>
          Message <span aria-hidden="true">*</span>
        </label>
        <textarea
          id="inq-message"
          rows={4}
          placeholder="Describe your requirements or questions..."
          aria-required="true"
          aria-describedby={errors.message ? 'inq-message-error' : undefined}
          className={`${errors.message ? inputErrorClass : inputClass} resize-none leading-relaxed`}
          {...register('message', { required: 'Message is required' })}
        />
        {errors.message && (
          <p id="inq-message-error" role="alert" className="mt-1 text-[10px] text-red-400 font-sans">
            {errors.message.message}
          </p>
        )}
      </div>

      {/* Server-side error */}
      {submitError && (
        <p
          role="alert"
          className="text-xs text-red-400 font-sans bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3"
        >
          {submitError}
        </p>
      )}

      {/* Submit */}
      <button
        type="submit"
        disabled={isSubmitting}
        className="mt-2 w-full py-3 bg-soft-gold hover:bg-soft-gold-hover disabled:opacity-60 disabled:cursor-not-allowed text-matte-black rounded-xl text-xs font-sans tracking-widest uppercase font-bold flex items-center justify-center gap-2 transition-all shadow-[0_4px_15px_rgba(212,175,55,0.2)]"
      >
        {isSubmitting ? (
          <>
            <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24" aria-hidden="true">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
            </svg>
            <span>Sending…</span>
          </>
        ) : (
          <>
            <span>Send Inquiry</span>
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </>
        )}
      </button>
    </form>
  );
}

/* --------------------------------------------------------------------------
 * ServiceDetailPage  — Task 15.2
 * Route: /services/:slug
 * Fetches GET /api/v1/services/:slug
 * ------------------------------------------------------------------------*/
export default function ServiceDetailPage() {
  const { slug } = useParams();
  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(false);

  const { data: settings } = useSettings();

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setFetchError(false);

    api
      .get(`/services/${slug}`)
      .then((res) => {
        if (!cancelled) {
          setService(res.data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setFetchError(true);
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [slug]);

  /* ---------- WhatsApp CTA ---------- */
  const buildWhatsAppUrl = () => {
    const phone = settings?.whatsapp ?? '';
    const message = `I'm interested in your ${service?.title} service. Please share more details.`;
    return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
  };

  /* ---------- Loading state ---------- */
  if (loading) {
    return (
      <div className="py-12 max-w-7xl mx-auto px-6 md:px-12">
        <SkeletonLoader variant="hero" />
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-6">
          <SkeletonLoader variant="text-line" count={6} />
        </div>
      </div>
    );
  }

  /* ---------- Not found / error state ---------- */
  if (fetchError || !service) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-6">
        <h1 className="text-4xl font-serif">Service Not Found</h1>
        <Link
          to="/services"
          className="px-6 py-2 bg-soft-gold text-matte-black text-xs font-sans tracking-widest uppercase font-bold rounded-full"
        >
          Back to Services
        </Link>
      </div>
    );
  }

  return (
    <>
      <MetaTags
        title={`${service.title} | MM Interior`}
        description={service.shortDescription}
        image={service.heroBanner}
      />

      {/* ── 1. Hero Banner (fullscreen image) ─────────────────────────────── */}
      <section
        className="relative h-screen min-h-[500px] w-full flex items-end overflow-hidden border-b border-gray-200/50 dark:border-warm-white/10"
        aria-label={`${service.title} hero`}
      >
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-t from-charcoal/90 dark:from-matte-black via-charcoal/45 dark:via-matte-black/50 to-black/20 z-10" />
          <PremiumImage
            src={service.heroBanner}
            alt={service.title}
            aspectRatio="h-full w-full"
            className="w-full h-full object-cover"
          />
        </div>

        <div className="relative z-20 max-w-7xl mx-auto px-6 md:px-12 w-full pb-16">
          <motion.span
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-xs uppercase tracking-widest text-soft-gold font-sans font-bold mb-4 block"
          >
            Interior Service
          </motion.span>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="text-4xl md:text-6xl font-serif tracking-tight leading-tight max-w-3xl text-white"
          >
            {service.title}
          </motion.h1>
          {service.shortDescription && (
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="mt-4 text-stone-grey font-sans font-light text-sm max-w-xl leading-relaxed"
            >
              {service.shortDescription}
            </motion.p>
          )}
        </div>
      </section>

      {/* ── Main content ──────────────────────────────────────────────────── */}
      <div className="max-w-7xl mx-auto px-6 md:px-12 py-20 grid grid-cols-1 lg:grid-cols-3 gap-16">

        {/* LEFT / MAIN column */}
        <div className="lg:col-span-2 flex flex-col gap-16">

          {/* ── 2. Full Description ─────────────────────────────────────── */}
          <section aria-labelledby="service-description-heading">
            <h2
              id="service-description-heading"
              className="text-2xl font-serif text-soft-gold mb-6"
            >
              About This Service
            </h2>
            <p className="text-stone-grey font-sans font-light leading-relaxed text-base whitespace-pre-line">
              {service.fullDescription}
            </p>
          </section>

          {/* ── 3. Image Gallery ────────────────────────────────────────── */}
          {Array.isArray(service?.images) && service.images.length > 0 && (
            <section aria-labelledby="service-gallery-heading">
              <h2
                id="service-gallery-heading"
                className="text-xl font-serif text-charcoal dark:text-warm-white mb-6"
              >
                Gallery
              </h2>
              <div className="grid grid-cols-2 gap-4">
                {service.images.map((img, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, scale: 0.97 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4, delay: idx * 0.05 }}
                    className="rounded-2xl overflow-hidden border border-gray-200/50 dark:border-warm-white/10 shadow-md"
                  >
                    <PremiumImage
                      src={img}
                      alt={`${service.title} — example ${idx + 1}`}
                      aspectRatio="aspect-[4/3] w-full"
                      className="w-full h-full object-cover"
                    />
                  </motion.div>
                ))}
              </div>
            </section>
          )}

          {/* ── 4. Video Showcase ───────────────────────────────────────── */}
          {service.videoUrl && (
            <section aria-labelledby="service-video-heading">
              <h2
                id="service-video-heading"
                className="text-xl font-serif text-warm-white mb-6"
              >
                Video Showcase
              </h2>
              <div className="relative w-full rounded-2xl overflow-hidden border border-warm-white/10 shadow-lg aspect-video bg-black">
                {/* Support both YouTube/Vimeo embed URLs and direct video files */}
                {/youtube\.com|youtu\.be|vimeo\.com/.test(service.videoUrl) ? (
                  <iframe
                    src={service.videoUrl}
                    title={`${service.title} video showcase`}
                    className="absolute inset-0 w-full h-full"
                    allowFullScreen
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    loading="lazy"
                  />
                ) : (
                  <video
                    src={service.videoUrl}
                    controls
                    className="absolute inset-0 w-full h-full object-cover"
                    title={`${service.title} video showcase`}
                  />
                )}
              </div>
            </section>
          )}

          {/* ── 5. Pricing Range ────────────────────────────────────────── */}
          {service.pricingRange && (
            <section
              className="p-8 rounded-2xl glass-panel border border-warm-white/10 flex flex-col sm:flex-row items-center justify-between gap-6"
              aria-label="Pricing range"
            >
              <div>
                <span className="text-[10px] uppercase tracking-widest text-stone-grey font-sans block mb-1">
                  Estimated Price Range
                </span>
                <p className="text-2xl font-serif text-soft-gold">{service.pricingRange}</p>
              </div>
              <Link
                to="/get-quote"
                className="px-6 py-3 bg-soft-gold hover:bg-soft-gold-hover text-matte-black text-xs font-sans font-bold tracking-widest uppercase rounded-full transition-all"
              >
                Get a Free Quote
              </Link>
            </section>
          )}

          {/* ── 6. Benefits List ────────────────────────────────────────── */}
          {Array.isArray(service?.benefits) && service.benefits.length > 0 && (
            <section aria-labelledby="service-benefits-heading">
              <h2
                id="service-benefits-heading"
                className="text-xl font-serif text-warm-white mb-6"
              >
                Key Benefits
              </h2>
              <ul className="flex flex-col gap-3" role="list">
                {service.benefits.map((benefit, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <span
                      className="w-5 h-5 rounded-full bg-soft-gold/10 border border-soft-gold/30 flex items-center justify-center text-soft-gold shrink-0 mt-0.5"
                      aria-hidden="true"
                    >
                      {/* checkmark icon */}
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                      </svg>
                    </span>
                    <span className="text-stone-grey font-sans font-light text-sm leading-relaxed">
                      {benefit}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* ── 7. WhatsApp CTA ─────────────────────────────────────────── */}
          <section
            className="p-8 rounded-2xl glass-panel border border-warm-white/10 flex flex-col sm:flex-row items-center gap-6"
            aria-label="WhatsApp contact"
          >
            <div className="flex-1">
              <h3 className="text-lg font-serif text-warm-white mb-1">Chat with Us on WhatsApp</h3>
              <p className="text-stone-grey text-xs font-sans font-light leading-relaxed">
                Reach our design team directly for quick queries or to schedule a site visit.
              </p>
            </div>
            <a
              href={buildWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-500 rounded-full text-white text-xs font-sans font-bold tracking-widest uppercase transition-all shadow-md shrink-0"
              aria-label={`Contact us on WhatsApp about ${service.title}`}
            >
              {/* WhatsApp icon */}
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
              </svg>
              <span>WhatsApp Us</span>
            </a>
          </section>
        </div>

        {/* RIGHT SIDEBAR: Inquiry Form */}
        <aside>
          <div className="sticky top-32 glass-panel p-8 rounded-2xl border border-warm-white/10">
            <h3 className="text-xl font-serif text-soft-gold mb-2">Studio Inquiry</h3>
            <p className="text-stone-grey text-xs font-sans font-light leading-relaxed mb-6">
              Request a catalog walkthrough or site consultation with our senior designer.
            </p>
            {/* Task 15.3 — inline inquiry form */}
            <ServiceInquiryForm slug={slug} />
          </div>
        </aside>
      </div>
    </>
  );
}
