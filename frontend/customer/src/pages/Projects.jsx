import { motion } from 'framer-motion';
import MetaTags from '../components/common/MetaTags';
import ProjectCard from '../components/common/ProjectCard';
import SkeletonLoader from '../components/common/SkeletonLoader';
import useProjects from '../hooks/useProjects';
import { Sparkles } from '../components/Icons';

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.08,
    },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
};

export default function ProjectsListPage() {
  const { data: projects, loading, error } = useProjects();

  return (
    <>
      <MetaTags
        title="Interior Design Projects | MM Interior"
        description="Explore MM Interior's portfolio of completed projects — from luxury residences to executive commercial spaces across India."
      />

      <div className="py-20 max-w-7xl mx-auto px-6 md:px-12">
        {/* Page heading */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gray-200/50 dark:bg-warm-white/5 border border-gray-300/30 dark:border-warm-white/10 text-soft-gold text-xs tracking-widest uppercase font-sans mb-6 font-bold"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Our Portfolio</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1 }}
            className="text-5xl md:text-7xl font-serif tracking-tight mb-8 text-charcoal dark:text-warm-white font-bold"
          >
            Our{' '}
            <span className="italic font-normal text-gold-gradient">Projects</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.2 }}
            className="text-stone-grey text-lg font-sans font-light leading-relaxed"
          >
            Browse our completed work — each project a story of thoughtful design,
            quality craftsmanship, and spaces that feel truly lived-in.
          </motion.p>
        </div>

        {/* Error state */}
        {error && (
          <p className="text-center text-red-500 font-sans py-12">
            Failed to load projects. Please try again later.
          </p>
        )}

        {/* Loading skeleton — 6 card placeholders in responsive grid */}
        {loading && !error && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            <SkeletonLoader variant="card" count={6} />
          </div>
        )}

        {/* Projects grid */}
        {!loading && !error && Array.isArray(projects) && (
          <>
            {projects.length === 0 ? (
              <p className="text-center text-stone-grey font-sans py-12">
                No projects found. Check back soon.
              </p>
            ) : (
              <motion.div
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
              >
                {projects.map((project) => (
                  <motion.div key={project._id} variants={cardVariants}>
                    <ProjectCard
                      _id={project._id}
                      title={project.title}
                      location={project.location}
                      budgetRange={project.budgetRange}
                      timeline={project.timeline}
                      thumbnail={project.thumbnail}
                    />
                  </motion.div>
                ))}
              </motion.div>
            )}
          </>
        )}
      </div>
    </>
  );
}
