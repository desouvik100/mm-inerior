import { Link } from 'react-router-dom';
import PremiumImage from './PremiumImage';

/**
 * ProjectCard — displays a single project summary with thumbnail, title,
 * location, and budget range. Links to the full project page.
 */
export default function ProjectCard({ _id, title, location, budgetRange, thumbnail }) {
  return (
    <Link
      to={`/projects/${_id}`}
      className="group block bg-white dark:bg-zinc-900/60 border border-gray-200/50 dark:border-zinc-800/80 rounded-2xl shadow-[0_4px_20px_-4px_rgba(0,0,0,0.04)] hover:shadow-[0_20px_40px_-10px_rgba(0,0,0,0.08)] dark:hover:shadow-[0_20px_40px_-10px_rgba(0,0,0,0.4)] transition-all duration-500 overflow-hidden hover:-translate-y-1"
    >
      {/* Thumbnail */}
      <PremiumImage 
        src={thumbnail} 
        alt={title} 
        aspectRatio="aspect-[4/3] w-full" 
        className="object-cover w-full h-full" 
      />

      {/* Card body */}
      <div className="p-6">
        <h3 className="font-serif text-lg font-bold text-charcoal dark:text-warm-white group-hover:text-soft-gold transition-colors duration-300 line-clamp-2 leading-snug">
          {title}
        </h3>

        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 items-center">
          {location && (
            <p className="text-xs text-stone-grey flex items-center gap-1 font-light">
              <span aria-hidden="true" className="opacity-75">📍</span>
              {location}
            </p>
          )}

          {budgetRange && (
            <p className="text-xs text-soft-gold font-semibold uppercase tracking-wider ml-auto">{budgetRange}</p>
          )}
        </div>
      </div>
    </Link>
  );
}

