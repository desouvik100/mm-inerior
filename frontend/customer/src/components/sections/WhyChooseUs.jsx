const benefits = [
  {
    title: 'Expert Designers',
    description:
      'Our team of certified interior designers brings 10+ years of experience crafting spaces that balance beauty and function.',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-8 h-8" aria-hidden="true">
        <path d="M12 2a5 5 0 1 1 0 10A5 5 0 0 1 12 2z" />
        <path d="M4 20c0-4 3.58-7 8-7s8 3 8 7" />
        <path d="M17 10l1.5 1.5L22 8" />
      </svg>
    ),
  },
  {
    title: 'Premium Materials',
    description:
      'We source only the finest materials from trusted suppliers worldwide, ensuring durability meets refined aesthetics.',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-8 h-8" aria-hidden="true">
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
      </svg>
    ),
  },
  {
    title: 'On-Time Delivery',
    description:
      'We commit to project timelines and deliver without delays — because your time is as valuable as your space.',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-8 h-8" aria-hidden="true">
        <circle cx="12" cy="12" r="10" />
        <polyline points="12 6 12 12 16 14" />
      </svg>
    ),
  },
  {
    title: 'Customer First',
    description:
      'Your satisfaction is our priority — we work closely with you at every step until you truly love the result.',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-8 h-8" aria-hidden="true">
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
      </svg>
    ),
  },
  {
    title: 'Budget Transparent',
    description:
      'Clear, honest pricing with no hidden costs or last-minute surprises — what we quote is what you pay.',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-8 h-8" aria-hidden="true">
        <line x1="12" y1="1" x2="12" y2="23" />
        <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
      </svg>
    ),
  },
  {
    title: 'End-to-End Service',
    description:
      'From design concept to final installation, we handle everything — a seamless, stress-free experience from start to finish.',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-8 h-8" aria-hidden="true">
        <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
      </svg>
    ),
  },
];

function BenefitCard({ icon, title, description }) {
  return (
    <div
      className="group flex flex-col items-start gap-5 p-8 bg-white dark:bg-luxury-black border border-stone-200 dark:border-white/5 rounded-2xl
                 transition-all duration-300 ease-out
                 hover:shadow-[0_8px_40px_rgba(212,175,55,0.12)] hover:-translate-y-1 hover:border-soft-gold/40"
    >
      {/* Icon wrapper */}
      <div
        className="flex items-center justify-center w-14 h-14 rounded-xl
                   bg-soft-gold/10 text-soft-gold
                   group-hover:bg-soft-gold group-hover:text-white
                   transition-all duration-300"
        aria-hidden="true"
      >
        {icon}
      </div>

      {/* Text */}
      <div className="flex flex-col gap-2">
        <h3 className="font-serif text-xl font-semibold text-matte-black dark:text-warm-white tracking-wide">
          {title}
        </h3>
        <p className="font-sans text-sm font-light leading-relaxed text-stone-grey">
          {description}
        </p>
      </div>
    </div>
  );
}

export default function WhyChooseUs() {
  return (
    <section
      className="py-24 bg-warm-white dark:bg-matte-black"
      aria-labelledby="why-choose-us-heading"
    >
      <div className="max-w-7xl mx-auto px-6 md:px-12">

        {/* Section header */}
        <div className="flex flex-col items-center text-center gap-4 mb-16">
          <span className="font-sans text-xs font-semibold tracking-[0.2em] uppercase text-soft-gold">
            Why MM Interior
          </span>
          <h2
            id="why-choose-us-heading"
            className="font-serif text-4xl md:text-5xl font-bold text-matte-black dark:text-warm-white leading-tight"
          >
            The Difference You Can Feel
          </h2>
          <p className="font-sans text-base font-light text-stone-grey max-w-xl leading-relaxed">
            We bring together design expertise, premium craftsmanship, and a client-first approach to create spaces that truly reflect you.
          </p>
          {/* Decorative rule */}
          <div className="flex items-center gap-3 mt-2" aria-hidden="true">
            <div className="h-px w-12 bg-soft-gold/40" />
            <div className="w-2 h-2 rounded-full bg-soft-gold" />
            <div className="h-px w-12 bg-soft-gold/40" />
          </div>
        </div>

        {/* Cards grid — 1 col mobile, 2 col tablet, 3 col desktop */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {benefits.map((benefit) => (
            <BenefitCard
              key={benefit.title}
              icon={benefit.icon}
              title={benefit.title}
              description={benefit.description}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
