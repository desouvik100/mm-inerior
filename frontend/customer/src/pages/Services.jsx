import { motion } from 'framer-motion';
import MetaTags from '../components/common/MetaTags';
import ServiceCard from '../components/common/ServiceCard';
import SkeletonLoader from '../components/common/SkeletonLoader';
import useServices from '../hooks/useServices';

export default function Services() {
  const { data: services, loading, error } = useServices();

  return (
    <>
      <MetaTags
        title="Interior Design Services | MM Interior"
        description="Explore MM Interior's full range of bespoke interior design services — from false ceilings to complete living room and executive office transformations."
      />

      <div className="py-20 max-w-7xl mx-auto px-6 md:px-12">
        {/* Page heading */}
        <div className="text-center max-w-3xl mx-auto mb-20 mt-8">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gray-200/50 dark:bg-warm-white/5 border border-gray-300/30 dark:border-warm-white/10 text-soft-gold text-xs tracking-widest uppercase font-sans mb-6 font-bold"
          >
            <span>Design Offerings</span>
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-5xl md:text-7xl font-serif tracking-tight mb-6 text-charcoal dark:text-warm-white font-bold"
          >
            Our Services
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-stone-grey text-lg font-light leading-relaxed font-sans"
          >
            From false ceilings to complete living room and executive office designs,
            we curate and execute each space to the highest standard.
          </motion.p>
        </div>

        {/* Error state */}
        {error && (
          <p className="text-center text-red-500 dark:text-red-400 mt-8">
            Failed to load services. Please try again later.
          </p>
        )}

        {/* Services grid — skeleton while loading */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {loading ? (
            <SkeletonLoader variant="card" count={6} />
          ) : (
            (Array.isArray(services) ? services : []).map((service, idx) => (
              <motion.div
                key={service._id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.05 }}
              >
                <ServiceCard service={service} />
              </motion.div>
            ))
          )}
        </div>

        {/* Empty state */}
        {!loading && !error && (!Array.isArray(services) || services.length === 0) && (
          <p className="text-center text-gray-500 dark:text-gray-400 mt-16">
            No services available at the moment. Check back soon.
          </p>
        )}
      </div>
    </>
  );
}
