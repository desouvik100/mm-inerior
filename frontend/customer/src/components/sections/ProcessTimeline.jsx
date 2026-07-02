import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';

/** ─── Step data ─────────────────────────────────────────────── */
const STEPS = [
  {
    number: '01',
    title: 'Initial Consultation',
    description: 'We meet to understand your vision, needs, and budget',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"
        className="w-6 h-6" aria-hidden="true">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      </svg>
    ),
  },
  {
    number: '02',
    title: 'Concept Design',
    description: 'Our designers create initial mood boards and space layouts',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"
        className="w-6 h-6" aria-hidden="true">
        <path d="M12 20h9" />
        <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
      </svg>
    ),
  },
  {
    number: '03',
    title: 'Design Approval',
    description: "We refine designs based on your feedback until you're satisfied",
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"
        className="w-6 h-6" aria-hidden="true">
        <polyline points="20 6 9 17 4 12" />
      </svg>
    ),
  },
  {
    number: '04',
    title: 'Material Selection',
    description: 'Choose from our curated collection of premium materials',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"
        className="w-6 h-6" aria-hidden="true">
        <rect x="3" y="3" width="7" height="7" />
        <rect x="14" y="3" width="7" height="7" />
        <rect x="14" y="14" width="7" height="7" />
        <rect x="3" y="14" width="7" height="7" />
      </svg>
    ),
  },
  {
    number: '05',
    title: 'Execution & Installation',
    description: 'Our skilled team brings the design to life on-site',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"
        className="w-6 h-6" aria-hidden="true">
        <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
      </svg>
    ),
  },
  {
    number: '06',
    title: 'Final Walkthrough',
    description: 'We do a thorough inspection and ensure your complete satisfaction',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"
        className="w-6 h-6" aria-hidden="true">
        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
        <circle cx="12" cy="12" r="3" />
      </svg>
    ),
  },
];

/** ─── Animation variants ─────────────────────────────────────── */
const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.18,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 32 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: [0.25, 0.46, 0.45, 0.94] },
  },
};

/** ─── Single step card ───────────────────────────────────────── */
function StepCard({ step, index }) {
  const isEven = index % 2 === 0;

  return (
    <motion.div
      variants={itemVariants}
      className={`relative flex flex-col md:flex-row items-start md:items-center gap-6
                  ${isEven ? 'md:flex-row' : 'md:flex-row-reverse'}`}
    >
      {/* ── Connector line (desktop only, hidden for last item) ── */}
      {index < STEPS.length - 1 && (
        <span
          className="hidden md:block absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2
                     w-full h-px bg-soft-gold/20 -z-10 pointer-events-none"
          aria-hidden="true"
        />
      )}

      {/* ── Icon badge ───────────────────────────────────────── */}
      <div className="relative flex-shrink-0">
        {/* Step number chip */}
        <span
          className="absolute -top-2 -left-2 z-10 flex items-center justify-center
                     w-6 h-6 rounded-full bg-soft-gold text-matte-black
                     font-sans text-[10px] font-bold tracking-widest"
          aria-hidden="true"
        >
          {step.number}
        </span>

        {/* Icon circle */}
        <div
          className="flex items-center justify-center w-16 h-16 rounded-2xl
                     bg-soft-gold/10 text-soft-gold border border-soft-gold/20
                     transition-all duration-300
                     group-hover:bg-soft-gold group-hover:text-white"
        >
          {step.icon}
        </div>
      </div>

      {/* ── Text content ─────────────────────────────────────── */}
      <div className={`flex flex-col gap-1.5 ${isEven ? 'md:text-left' : 'md:text-right'}`}>
        <h3 className="font-serif text-lg font-semibold text-matte-black dark:text-warm-white tracking-wide">
          {step.title}
        </h3>
        <p className="font-sans text-sm font-light leading-relaxed text-stone-grey max-w-[220px]">
          {step.description}
        </p>
      </div>
    </motion.div>
  );
}

/** ─── Mobile vertical timeline item ─────────────────────────── */
function MobileStepItem({ step, index }) {
  const isLast = index === STEPS.length - 1;

  return (
    <motion.li variants={itemVariants} className="relative flex gap-5">
      {/* Vertical connector */}
      {!isLast && (
        <span
          className="absolute left-[1.9375rem] top-16 bottom-0 w-px bg-soft-gold/20"
          aria-hidden="true"
        />
      )}

      {/* Icon column */}
      <div className="relative flex-shrink-0">
        <span
          className="absolute -top-1.5 -left-1.5 z-10 flex items-center justify-center
                     w-5 h-5 rounded-full bg-soft-gold text-matte-black
                     font-sans text-[9px] font-bold"
          aria-hidden="true"
        >
          {step.number}
        </span>
        <div
          className="flex items-center justify-center w-14 h-14 rounded-xl
                     bg-soft-gold/10 text-soft-gold border border-soft-gold/20"
        >
          {step.icon}
        </div>
      </div>

      {/* Text */}
      <div className="flex flex-col gap-1 pt-1 pb-8">
        <h3 className="font-serif text-base font-semibold text-matte-black dark:text-warm-white">
          {step.title}
        </h3>
        <p className="font-sans text-sm font-light leading-relaxed text-stone-grey">
          {step.description}
        </p>
      </div>
    </motion.li>
  );
}

/** ─── Section ───────────────────────────────────────────────── */
export default function ProcessTimeline() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.15 });

  return (
    <section
      ref={ref}
      className="py-24 bg-warm-white dark:bg-matte-black overflow-hidden"
      aria-labelledby="process-timeline-heading"
    >
      <div className="max-w-7xl mx-auto px-6 md:px-12">

        {/* ── Section header ─────────────────────────────────── */}
        <div className="flex flex-col items-center text-center gap-4 mb-20">
          <span className="font-sans text-xs font-semibold tracking-[0.2em] uppercase text-soft-gold">
            How We Work
          </span>
          <h2
            id="process-timeline-heading"
            className="font-serif text-4xl md:text-5xl font-bold text-matte-black dark:text-warm-white leading-tight"
          >
            Our Design Process
          </h2>
          <p className="font-sans text-base font-light text-stone-grey max-w-xl leading-relaxed">
            A clear, collaborative journey from first conversation to final reveal — every step crafted around you.
          </p>
          {/* Decorative rule */}
          <div className="flex items-center gap-3 mt-2" aria-hidden="true">
            <div className="h-px w-12 bg-soft-gold/40" />
            <div className="w-2 h-2 rounded-full bg-soft-gold" />
            <div className="h-px w-12 bg-soft-gold/40" />
          </div>
        </div>

        {/* ── Mobile: vertical timeline (shown below md) ──────── */}
        <motion.ol
          className="flex flex-col md:hidden"
          variants={containerVariants}
          initial="hidden"
          animate={inView ? 'visible' : 'hidden'}
          aria-label="Design process steps"
        >
          {STEPS.map((step, index) => (
            <MobileStepItem key={step.number} step={step} index={index} />
          ))}
        </motion.ol>

        {/* ── Desktop: zigzag / alternating horizontal layout ─── */}
        <motion.div
          className="hidden md:grid grid-cols-1 gap-0"
          variants={containerVariants}
          initial="hidden"
          animate={inView ? 'visible' : 'hidden'}
          aria-label="Design process steps"
        >
          {STEPS.map((step, index) => {
            const isEven = index % 2 === 0;
            const isLast = index === STEPS.length - 1;

            return (
              <motion.div
                key={step.number}
                variants={itemVariants}
                className="group relative flex items-center gap-10 py-8"
              >
                {/* Vertical connector between rows */}
                {!isLast && (
                  <span
                    className={`absolute bottom-0 h-px w-full bg-soft-gold/15 pointer-events-none`}
                    aria-hidden="true"
                  />
                )}

                {/* Left side — content or spacer */}
                <div
                  className={`flex-1 ${
                    isEven ? 'flex flex-col items-end text-right pr-10' : 'invisible'
                  }`}
                >
                  {isEven && (
                    <>
                      <h3 className="font-serif text-xl font-semibold text-matte-black dark:text-warm-white tracking-wide mb-1.5">
                        {step.title}
                      </h3>
                      <p className="font-sans text-sm font-light leading-relaxed text-stone-grey max-w-[260px]">
                        {step.description}
                      </p>
                    </>
                  )}
                </div>

                {/* Centre icon badge */}
                <div className="relative flex-shrink-0">
                  <span
                    className="absolute -top-2 -right-2 z-10 flex items-center justify-center
                               w-7 h-7 rounded-full bg-soft-gold text-matte-black
                               font-sans text-xs font-bold tracking-widest shadow-md"
                    aria-hidden="true"
                  >
                    {step.number}
                  </span>
                  <div
                    className="flex items-center justify-center w-20 h-20 rounded-2xl
                               bg-soft-gold/10 text-soft-gold border border-soft-gold/20
                               group-hover:bg-soft-gold group-hover:text-white
                               transition-all duration-300 shadow-sm"
                  >
                    {/* Larger icon for desktop */}
                    <span className="[&>svg]:w-8 [&>svg]:h-8">
                      {step.icon}
                    </span>
                  </div>
                </div>

                {/* Right side — content or spacer */}
                <div
                  className={`flex-1 ${
                    !isEven ? 'flex flex-col items-start text-left pl-10' : 'invisible'
                  }`}
                >
                  {!isEven && (
                    <>
                      <h3 className="font-serif text-xl font-semibold text-matte-black dark:text-warm-white tracking-wide mb-1.5">
                        {step.title}
                      </h3>
                      <p className="font-sans text-sm font-light leading-relaxed text-stone-grey max-w-[260px]">
                        {step.description}
                      </p>
                    </>
                  )}
                </div>
              </motion.div>
            );
          })}
        </motion.div>

      </div>
    </section>
  );
}
