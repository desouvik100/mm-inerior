import { useEffect, useRef, useState } from 'react';
import { useInView } from 'framer-motion';

/** Static stats data */
const STATS = [
  { value: 500, suffix: '+', label: 'Projects Completed' },
  { value: 10,  suffix: '+', label: 'Years Experience'   },
  { value: 1000, suffix: '+', label: 'Happy Clients'     },
  { value: 50,  suffix: '+', label: 'Design Awards'      },
];

const ANIMATION_DURATION_MS = 1500;

/**
 * Animates a number from 0 to `target` over `duration` ms once `active` becomes true.
 */
function useCountUp(target, active, duration = ANIMATION_DURATION_MS) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!active) return;

    let startTime = null;
    let rafId;

    function step(timestamp) {
      if (!startTime) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease-out cubic for a smooth deceleration
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(eased * target));
      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      }
    }

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [active, target, duration]);

  return count;
}

/** Individual stat card with its own counter */
function StatCard({ value, suffix, label }) {
  const ref = useRef(null);
  // Trigger once when 30 % of the card is visible
  const inView = useInView(ref, { once: true, amount: 0.3 });
  const count = useCountUp(value, inView);

  return (
    <div
      ref={ref}
      className="glass-panel flex flex-col items-center justify-center gap-3 py-10 px-6
                 border border-gray-200/50 dark:border-zinc-800/80 rounded-2xl
                 transition-all duration-500 hover:-translate-y-1 hover:shadow-xl"
      aria-label={`${value}${suffix} ${label}`}
    >
      {/* Animated number */}
      <p
        className="font-serif text-5xl md:text-6xl font-bold text-soft-gold"
        aria-live="polite"
      >
        {count}
        <span className="text-3xl md:text-4xl">{suffix}</span>
      </p>

      {/* Decorative divider */}
      <span className="block w-10 h-px bg-soft-gold/40" aria-hidden="true" />

      {/* Label */}
      <p className="font-sans text-xs md:text-sm font-semibold tracking-[0.15em] uppercase text-charcoal/80 dark:text-stone-grey/90 text-center">
        {label}
      </p>
    </div>
  );
}

/**
 * StatsCounter section — displays key business metrics with animated counters.
 * Numbers count up from 0 to their target value when the section scrolls into view.
 */
export default function StatsCounter() {
  return (
    <section
      className="bg-warm-white dark:bg-matte-black py-24 px-6 md:px-12"
      aria-labelledby="stats-heading"
    >
      <div className="max-w-7xl mx-auto">
        {/* Optional section label */}
        <div className="text-center mb-16">
          <p className="font-sans text-xs tracking-[0.3em] uppercase text-soft-gold mb-3 font-bold">
            By the Numbers
          </p>
          <h2
            id="stats-heading"
            className="font-serif text-4xl md:text-5xl font-bold text-charcoal dark:text-warm-white leading-tight"
          >
            Trusted by Hundreds of Happy Clients
          </h2>
        </div>

        {/* Responsive grid — 1 col mobile / 2 col tablet / 4 col desktop */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {STATS.map((stat) => (
            <StatCard
              key={stat.label}
              value={stat.value}
              suffix={stat.suffix}
              label={stat.label}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
