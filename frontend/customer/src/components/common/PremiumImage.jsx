import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * PremiumImage - A highly polished image loader with skeletons and custom fallbacks.
 *
 * Props:
 *   src          {string}  Image source URL
 *   alt          {string}  Alt text
 *   aspectRatio  {string}  Tailwind aspect-ratio class (e.g. 'aspect-video', 'aspect-square', 'aspect-[16/10]', 'h-full w-full')
 *   className    {string}  Additional classes for styling (e.g. 'object-cover')
 */
export default function PremiumImage({ src, alt, aspectRatio = 'aspect-[16/10]', className = 'object-cover w-full h-full' }) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isError, setIsError] = useState(!src);

  useEffect(() => {
    if (!src) {
      setIsError(true);
    } else {
      setIsError(false);
      setIsLoaded(false);
    }
  }, [src]);

  const isHAuto = aspectRatio === 'h-auto';

  return (
    <div className={`relative overflow-hidden w-full ${isHAuto ? 'h-auto' : aspectRatio} bg-sand-light dark:bg-zinc-900/60`}>
      <AnimatePresence mode="wait">
        {/* Error Fallback State */}
        {isError ? (
          <motion.div
            key="fallback"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className={`flex flex-col items-center justify-center p-6 text-center bg-gradient-to-tr from-sand-dark/20 to-sand-light/60 dark:from-zinc-950 dark:to-zinc-900/50 border border-gray-200/30 dark:border-zinc-800 ${isHAuto ? 'h-64' : 'absolute inset-0'}`}
          >
            {/* Elegant architect/interior line logo */}
            <svg
              className="w-12 h-12 mb-3 text-soft-gold/60 dark:text-soft-gold/40 animate-pulse"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              {/* Luxury interior isometric box/layout vector */}
              <path d="M3 9l9-6 9 6v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9z" />
              <polyline points="9 22 9 12 15 12 15 22" />
              <line x1="12" y1="3" x2="12" y2="12" />
            </svg>
            <p className="font-serif text-sm italic tracking-widest text-soft-gold/70 dark:text-soft-gold-hover/60">
              MM Interior Concept
            </p>
            <p className="font-sans text-[10px] uppercase tracking-widest text-stone-grey mt-1">
              Bespoke Spaces
            </p>
          </motion.div>
        ) : (
          <div key="image-container" className={isHAuto ? 'relative w-full h-full' : 'absolute inset-0 w-full h-full'}>
            {/* Loading Skeleton */}
            {!isLoaded && (
              <div className={`z-10 w-full bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 dark:from-zinc-800 dark:via-zinc-700 dark:to-zinc-800 animate-[pulse_1.5s_infinite] bg-[length:200%_100%] ${isHAuto ? 'h-64 relative' : 'absolute inset-0'}`} />
            )}
            
            {/* Actual Image */}
            <motion.img
              src={src}
              alt={alt || "MM Interior"}
              loading="lazy"
              onLoad={() => setIsLoaded(true)}
              onError={() => setIsError(true)}
              initial={{ opacity: 0, scale: 1.02 }}
              animate={{ 
                opacity: isLoaded ? 1 : 0, 
                scale: isLoaded ? 1 : 1.02 
              }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
              className={`${className} ${isHAuto ? 'relative' : ''} transition-transform duration-700 hover:scale-105`}
            />
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
