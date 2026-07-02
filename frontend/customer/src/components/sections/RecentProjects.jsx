import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import useProjects from '../../hooks/useProjects';
import SkeletonLoader from '../common/SkeletonLoader';
import ProjectCard from '../common/ProjectCard';
import { Sparkles } from '../Icons';

export default function RecentProjects() {
  const { data, loading, error } = useProjects();

  const recentProjects = (Array.isArray(data) ? data : []).slice(0, 3);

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
    <section className="py-24 bg-sand-light dark:bg-zinc-900/10 border-y border-gray-200/50 dark:border-zinc-800/40" aria-labelledby="recent-projects-heading">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        {/* Section header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
          <div>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gray-200/50 dark:bg-warm-white/5 border border-gray-300/30 dark:border-warm-white/10 text-soft-gold text-xs tracking-widest uppercase font-sans mb-4 font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Atelier Works</span>
            </div>
            <h2
              id="recent-projects-heading"
              className="text-4xl md:text-5xl font-serif font-bold text-charcoal dark:text-warm-white leading-tight"
            >
              Recent Projects
            </h2>
          </div>
          <Link
            to="/projects"
            className="text-soft-gold hover:text-soft-gold-hover font-sans text-xs tracking-widest uppercase font-bold flex items-center gap-2 transition-all group"
          >
            <span>View All Projects</span>
            <span className="group-hover:translate-x-1 transition-transform duration-300">→</span>
          </Link>
        </div>

        {/* Loading state */}
        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            <SkeletonLoader variant="card" count={3} />
          </div>
        )}

        {/* Error state */}
        {!loading && error && (
          <p className="text-center text-red-500 py-8">
            Failed to load projects. Please try again later.
          </p>
        )}

        {/* Projects grid */}
        {!loading && !error && recentProjects.length > 0 && (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.1 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            {recentProjects.map((project) => (
              <motion.div key={project._id} variants={itemVariants}>
                <ProjectCard {...project} />
              </motion.div>
            ))}
          </motion.div>
        )}

        {/* Empty state */}
        {!loading && !error && recentProjects.length === 0 && (
          <p className="text-center text-gray-500 py-8">No projects available yet.</p>
        )}
      </div>
    </section>
  );
}

