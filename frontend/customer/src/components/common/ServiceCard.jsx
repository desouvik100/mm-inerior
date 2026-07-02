import { Link } from 'react-router-dom';
import PremiumImage from './PremiumImage';

/**
 * ServiceCard — displays a single service with banner image, title,
 * short description, and a link to the service detail page.
 */
export default function ServiceCard({ service }) {
  const { title, slug, shortDescription, heroBanner } = service;

  return (
    <article className="group bg-white dark:bg-zinc-900/60 border border-gray-200/50 dark:border-zinc-800/80 rounded-2xl shadow-[0_4px_20px_-4px_rgba(0,0,0,0.04)] hover:shadow-[0_20px_40px_-10px_rgba(0,0,0,0.08)] dark:hover:shadow-[0_20px_40px_-10px_rgba(0,0,0,0.4)] transition-all duration-500 flex flex-col h-full overflow-hidden hover:-translate-y-1">
      {/* Banner image */}
      <PremiumImage 
        src={heroBanner} 
        alt={title} 
        aspectRatio="aspect-[16/10] w-full" 
        className="object-cover w-full h-full" 
      />

      {/* Card body */}
      <div className="flex flex-col flex-grow p-6 gap-3">
        <h3 className="font-serif text-xl font-bold text-charcoal dark:text-warm-white group-hover:text-soft-gold transition-colors duration-300 line-clamp-2">
          {title}
        </h3>

        {shortDescription && (
          <p className="font-sans text-sm font-light text-stone-grey leading-relaxed line-clamp-3 flex-grow">
            {shortDescription}
          </p>
        )}

        <Link
          to={`/services/${slug}`}
          className="mt-4 w-full py-2.5 rounded-xl border border-soft-gold/30 hover:border-soft-gold bg-transparent hover:bg-soft-gold text-soft-gold hover:text-white dark:hover:text-matte-black text-center text-xs tracking-widest uppercase font-sans font-bold transition-all duration-300"
        >
          Discover Service
        </Link>
      </div>
    </article>
  );
}

