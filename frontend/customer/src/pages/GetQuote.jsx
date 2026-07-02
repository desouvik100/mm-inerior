import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import api from '../lib/axios';
import MetaTags from '../components/common/MetaTags';

const SERVICE_OPTIONS = [
  { value: 'false-ceiling',     label: 'False Ceiling' },
  { value: 'modular-kitchen',   label: 'Modular Kitchen' },
  { value: 'wardrobe-design',   label: 'Wardrobe Design' },
  { value: 'pvc-panel',         label: 'PVC / WPC Panel' },
  { value: 'wallpaper',         label: 'Wallpaper & Wall Texture' },
  { value: 'tv-unit',           label: 'TV Unit' },
  { value: 'bedroom',           label: 'Bedroom Interior' },
  { value: 'living-room',       label: 'Living Room Interior' },
  { value: 'office',            label: 'Office Interior' },
  { value: 'commercial',        label: 'Commercial Space' },
];

const BUDGET_OPTIONS = [
  { value: 'under-50k',         label: 'Under ₹50,000' },
  { value: '50k-1l',            label: '₹50,000 – ₹1,00,000' },
  { value: '1l-5l',             label: '₹1,00,000 – ₹5,00,000' },
  { value: '5l-10l',            label: '₹5,00,000 – ₹10,00,000' },
  { value: 'above-10l',         label: 'Above ₹10,00,000' },
];

const inputClass =
  'w-full bg-white dark:bg-matte-black border border-gray-200 dark:border-warm-white/10 rounded-xl px-4 py-3 text-sm text-charcoal dark:text-warm-white placeholder-stone-grey/50 focus:outline-none focus:border-soft-gold/50 focus:ring-1 focus:ring-soft-gold/20 transition-all duration-200';
const inputErrorClass =
  'w-full bg-white dark:bg-matte-black border border-red-500/60 rounded-xl px-4 py-3 text-sm text-charcoal dark:text-warm-white placeholder-stone-grey/50 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500/20 transition-all duration-200';
const labelClass =
  'text-[10px] uppercase tracking-widest text-stone-grey dark:text-stone-grey/85 font-sans font-semibold block mb-2';

export default function GetQuote() {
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
      await api.post('/leads', { ...data, type: 'quotation' });
      setSubmitSuccess(true);
      reset();
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        'Something went wrong. Please try again.';
      setSubmitError(message);
    }
  };

  return (
    <>
      <MetaTags title="Get a Free Quote | MM Interior" />

      <div className="py-20 max-w-4xl mx-auto px-6">
        {/* Page Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gray-200/50 dark:bg-warm-white/5 border border-gray-300/30 dark:border-warm-white/10 text-soft-gold text-xs tracking-widest uppercase font-sans mb-6">
            <span>Free Quotation</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-serif tracking-tight mb-4 text-charcoal dark:text-warm-white">
            Get a{' '}
            <span className="italic font-normal text-gold-gradient">
              Free Quote
            </span>
          </h1>
          <p className="text-stone-grey text-sm font-sans font-light">
            Fill in your project details and we'll get back to you with a
            detailed estimate.
          </p>
        </div>

        {/* Success State */}
        {submitSuccess && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-panel p-10 rounded-3xl border border-gray-200/50 dark:border-warm-white/10 text-center flex flex-col items-center gap-5"
          >
            <div className="w-14 h-14 rounded-full bg-soft-gold/10 border border-soft-gold/40 flex items-center justify-center">
              <svg
                className="w-7 h-7 text-soft-gold"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>
            <h2 className="text-3xl font-serif text-charcoal dark:text-warm-white">
              Quote Request Received
            </h2>
            <p className="text-stone-grey text-sm font-sans font-light max-w-md leading-relaxed">
              Thank you! Our team will review your requirements and reach out
              with a detailed estimate shortly.
            </p>
            <button
              onClick={() => setSubmitSuccess(false)}
              className="mt-2 px-8 py-3 bg-soft-gold hover:bg-soft-gold-hover text-matte-black text-xs font-sans tracking-widest uppercase font-bold rounded-full transition-all"
            >
              Submit Another Request
            </button>
          </motion.div>
        )}

        {/* Form */}
        {!submitSuccess && (
          <div className="glass-panel p-8 md:p-12 rounded-3xl border border-gray-200/50 dark:border-warm-white/10">
            <form
              onSubmit={handleSubmit(onSubmit)}
              noValidate
              aria-label="Quotation request form"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Name */}
                <div>
                  <label htmlFor="name" className={labelClass}>
                    Your Name <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="name"
                    type="text"
                    placeholder="E.g. Madhav Sharma"
                    aria-required="true"
                    aria-describedby={errors.name ? 'name-error' : undefined}
                    className={errors.name ? inputErrorClass : inputClass}
                    {...register('name', { required: 'Name is required' })}
                  />
                  {errors.name && (
                    <p
                      id="name-error"
                      role="alert"
                      className="mt-1 text-[10px] text-red-400 font-sans"
                    >
                      {errors.name.message}
                    </p>
                  )}
                </div>

                {/* Phone */}
                <div>
                  <label htmlFor="phone" className={labelClass}>
                    Phone Number <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="phone"
                    type="text"
                    placeholder="+91 99999 99999"
                    aria-required="true"
                    aria-describedby={errors.phone ? 'phone-error' : undefined}
                    className={errors.phone ? inputErrorClass : inputClass}
                    {...register('phone', { required: 'Phone number is required' })}
                  />
                  {errors.phone && (
                    <p
                      id="phone-error"
                      role="alert"
                      className="mt-1 text-[10px] text-red-400 font-sans"
                    >
                      {errors.phone.message}
                    </p>
                  )}
                </div>

                {/* Email */}
                <div>
                  <label htmlFor="email" className={labelClass}>
                    Email Address
                  </label>
                  <input
                    id="email"
                    type="email"
                    placeholder="name@domain.com"
                    aria-describedby={errors.email ? 'email-error' : undefined}
                    className={errors.email ? inputErrorClass : inputClass}
                    {...register('email', {
                      pattern: {
                        value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                        message: 'Enter a valid email address',
                      },
                    })}
                  />
                  {errors.email && (
                    <p
                      id="email-error"
                      role="alert"
                      className="mt-1 text-[10px] text-red-400 font-sans"
                    >
                      {errors.email.message}
                    </p>
                  )}
                </div>

                {/* Location */}
                <div>
                  <label htmlFor="location" className={labelClass}>
                    Site Location
                  </label>
                  <input
                    id="location"
                    type="text"
                    placeholder="E.g. DLF Phase 5, Gurugram"
                    className={inputClass}
                    {...register('location')}
                  />
                </div>

                {/* Service Type */}
                <div>
                  <label htmlFor="serviceType" className={labelClass}>
                    Service Type <span aria-hidden="true">*</span>
                  </label>
                  <select
                    id="serviceType"
                    aria-required="true"
                    aria-describedby={
                      errors.serviceType ? 'serviceType-error' : undefined
                    }
                    className={
                      (errors.serviceType ? inputErrorClass : inputClass) +
                      ' cursor-pointer'
                    }
                    {...register('serviceType', {
                      required: 'Please select a service type',
                    })}
                  >
                    <option value="">Select a service...</option>
                    {SERVICE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  {errors.serviceType && (
                    <p
                      id="serviceType-error"
                      role="alert"
                      className="mt-1 text-[10px] text-red-400 font-sans"
                    >
                      {errors.serviceType.message}
                    </p>
                  )}
                </div>

                {/* Budget */}
                <div>
                  <label htmlFor="budget" className={labelClass}>
                    Budget Range <span aria-hidden="true">*</span>
                  </label>
                  <select
                    id="budget"
                    aria-required="true"
                    aria-describedby={
                      errors.budget ? 'budget-error' : undefined
                    }
                    className={
                      (errors.budget ? inputErrorClass : inputClass) +
                      ' cursor-pointer'
                    }
                    {...register('budget', {
                      required: 'Please select a budget range',
                    })}
                  >
                    <option value="">Select a budget range...</option>
                    {BUDGET_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  {errors.budget && (
                    <p
                      id="budget-error"
                      role="alert"
                      className="mt-1 text-[10px] text-red-400 font-sans"
                    >
                      {errors.budget.message}
                    </p>
                  )}
                </div>
              </div>

              {/* Project Description */}
              <div className="mt-6">
                <label htmlFor="description" className={labelClass}>
                  Project Description
                </label>
                <textarea
                  id="description"
                  rows={4}
                  placeholder="Describe your project requirements, dimensions, preferred style..."
                  className={
                    inputClass + ' resize-none leading-relaxed'
                  }
                  {...register('description')}
                />
              </div>

              {/* Submission Error */}
              {submitError && (
                <p
                  role="alert"
                  className="mt-5 text-xs text-red-400 font-sans bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3"
                >
                  {submitError}
                </p>
              )}

              {/* Submit Button */}
              <div className="mt-8 flex justify-end">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-2 px-8 py-3 rounded-full bg-soft-gold hover:bg-soft-gold-hover disabled:opacity-60 disabled:cursor-not-allowed text-matte-black text-xs font-sans uppercase tracking-widest font-bold shadow-[0_4px_15px_rgba(212,175,55,0.25)] transition-all"
                >
                  {isSubmitting ? (
                    <>
                      <svg
                        className="w-4 h-4 animate-spin"
                        fill="none"
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        />
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8v8H4z"
                        />
                      </svg>
                      <span>Submitting...</span>
                    </>
                  ) : (
                    <>
                      <span>Request Quote</span>
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M17 8l4 4m0 0l-4 4m4-4H3"
                        />
                      </svg>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </>
  );
}
