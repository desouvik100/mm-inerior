import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import useServices from '../../hooks/useServices';
import SkeletonLoader from '../common/SkeletonLoader';
import ServiceCard from '../common/ServiceCard';
import { Sparkles } from '../Icons';

export default function FeaturedServices() {
  const { data, loading } = useServices();

  const services = (Array.isArray(data) ? data : []).slice(0, 6);

  const containerVariants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } },
  };

  return (
    <section className="py-24 bg-sand-light dark:bg-zinc-900/10 border-y border-gray-200/50 dark:border-zinc-800/40">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        {/* Section header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
          <div>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gray-200/50 dark:bg-warm-white/5 border border-gray-300/30 dark:border-warm-white/10 text-soft-gold text-xs tracking-widest uppercase font-sans mb-4 font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Tailored Solutions</span>
            </div>
            <h2 className="text-4xl md:text-5xl font-serif font-bold text-charcoal dark:text-warm-white leading-tight">
              Design Services
            </h2>
          </div>
          <Link
            to="/services"
            className="text-soft-gold hover:text-soft-gold-hover font-sans text-xs tracking-widest uppercase font-bold flex items-center gap-2 transition-all group"
          >
            <span>View All Services</span>
            <span className="group-hover:translate-x-1 transition-transform duration-300">→</span>
          </Link>
        </div>

        {/* Responsive grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            <SkeletonLoader variant="card" count={3} />
          </div>
        ) : (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.1 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            {services.map((service) => (
              <motion.div key={service._id} variants={itemVariants}>
                <ServiceCard service={service} />
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </section>
  );
}

