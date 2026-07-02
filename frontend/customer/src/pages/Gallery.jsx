import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Masonry from 'react-masonry-css';
import useGallery from '../hooks/useGallery';
import MetaTags from '../components/common/MetaTags';
import SkeletonLoader from '../components/common/SkeletonLoader';
import { ChevronLeft, ChevronRight, X, Sparkles } from '../components/Icons';
import PremiumImage from '../components/common/PremiumImage';

const breakpointColumns = {
  default: 3,
  1100: 3,
  768: 2,
  500: 1,
};

function GalleryImage({ src, alt, category, onClick }) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.4 }}
      onClick={onClick}
      className="group relative rounded-2xl overflow-hidden border border-gray-200/50 dark:border-warm-white/10 mb-6 cursor-zoom-in shadow-sm hover:shadow-xl transition-all duration-500"
    >
      <PremiumImage
        src={src}
        alt={alt || 'MM Interior gallery image'}
        aspectRatio="h-auto"
        className="w-full h-auto object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-6 z-10 pointer-events-none">
        {category && (
          <span className="text-[10px] uppercase tracking-widest text-soft-gold font-sans font-bold mb-1">
            {category.replace(/-/g, ' ')}
          </span>
        )}
        {alt && (
          <p className="text-white text-xs font-sans font-light line-clamp-2">{alt}</p>
        )}
      </div>
    </motion.div>
  );
}

function LightboxImage({ src, alt }) {
  return (
    <div className="max-w-full max-h-[70vh] rounded-xl overflow-hidden border border-gray-200/20 shadow-2xl">
      <PremiumImage
        src={src}
        alt={alt}
        aspectRatio="h-auto"
        className="max-w-full max-h-[70vh] object-contain"
      />
    </div>
  );
}

export default function GalleryPage() {
  const { data: galleryData, loading, error } = useGallery();
  const [activeCategory, setActiveCategory] = useState('all');
  const [lightboxIndex, setLightboxIndex] = useState(null);

  // Derive unique categories from fetched data
  const categories = Array.isArray(galleryData)
    ? ['all', ...Array.from(new Set(galleryData.map((item) => item.category).filter(Boolean)))]
    : ['all'];

  const items = Array.isArray(galleryData) ? galleryData : [];

  const filteredItems =
    activeCategory === 'all'
      ? items
      : items.filter((item) => item.category === activeCategory);

  const handlePrev = useCallback(() => {
    setLightboxIndex((prev) =>
      prev === 0 ? filteredItems.length - 1 : prev - 1
    );
  }, [filteredItems.length]);

  const handleNext = useCallback(() => {
    setLightboxIndex((prev) =>
      prev === filteredItems.length - 1 ? 0 : prev + 1
    );
  }, [filteredItems.length]);

  // Keyboard navigation for lightbox
  useEffect(() => {
    if (lightboxIndex === null) return;

    const handleKeyDown = (e) => {
      if (e.key === 'ArrowLeft') handlePrev();
      else if (e.key === 'ArrowRight') handleNext();
      else if (e.key === 'Escape') setLightboxIndex(null);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxIndex, handlePrev, handleNext]);

  const handleCategoryChange = (cat) => {
    setActiveCategory(cat);
    setLightboxIndex(null);
  };

  return (
    <>
      <MetaTags title="Gallery | MM Interior" />

      <div className="py-20 max-w-7xl mx-auto px-6 md:px-12">
        {/* Page header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-warm-white/5 border border-warm-white/10 text-soft-gold text-xs tracking-widest uppercase font-sans mb-6">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Inspiration Studio</span>
          </div>
          <h1 className="text-5xl md:text-7xl font-serif tracking-tight mb-8">
            The Visual{' '}
            <span className="italic font-normal text-gold-gradient">Library</span>
          </h1>
          <p className="text-stone-grey text-lg font-sans font-light leading-relaxed">
            Browse through completed projects, custom installations, and design
            details fabricated by MM Interior.
          </p>
        </div>

        {/* Category filter buttons — dynamic from fetched data */}
        {!loading && categories.length > 1 && (
          <div className="flex flex-wrap items-center justify-center gap-3 mb-16 max-w-5xl mx-auto">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => handleCategoryChange(cat)}
                className={`px-5 py-2 rounded-full text-xs font-sans tracking-wider uppercase border transition-all duration-300 ${
                  activeCategory === cat
                    ? 'bg-soft-gold text-matte-black border-soft-gold font-bold shadow-[0_4px_15px_rgba(212,175,55,0.25)]'
                    : 'bg-transparent text-warm-white/70 border-warm-white/10 hover:text-warm-white hover:border-warm-white/30'
                }`}
              >
                {cat === 'all' ? 'All' : cat.replace(/-/g, ' ')}
              </button>
            ))}
          </div>
        )}

        {/* Error state */}
        {error && (
          <p className="text-center text-red-400 font-sans py-12 text-sm">
            Failed to load gallery. Please try again later.
          </p>
        )}

        {/* Loading skeleton */}
        {loading && !error && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <SkeletonLoader variant="card" count={8} />
          </div>
        )}

        {/* Masonry grid */}
        {!loading && !error && (
          <>
            {filteredItems.length === 0 ? (
              <div className="text-center py-20 text-stone-grey font-sans font-light">
                No items found in this category.
              </div>
            ) : (
              <Masonry
                breakpointCols={breakpointColumns}
                className="my-masonry-grid"
                columnClassName="my-masonry-grid_column"
              >
                {filteredItems.map((item, index) => (
                  <GalleryImage
                    key={item._id ?? `${item.imageUrl}-${index}`}
                    src={item.imageUrl}
                    alt={item.alt}
                    category={item.category}
                    onClick={() => setLightboxIndex(index)}
                  />
                ))}
              </Masonry>
            )}
          </>
        )}
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {lightboxIndex !== null && filteredItems[lightboxIndex] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/95 z-[100] flex items-center justify-center p-4 select-none"
            onClick={() => setLightboxIndex(null)}
          >
            {/* Close */}
            <button
              onClick={() => setLightboxIndex(null)}
              className="absolute top-6 right-6 text-warm-white/80 hover:text-warm-white z-50 p-2"
              aria-label="Close lightbox"
            >
              <X className="w-8 h-8" />
            </button>

            {/* Prev */}
            {filteredItems.length > 1 && (
              <button
                onClick={(e) => { e.stopPropagation(); handlePrev(); }}
                className="absolute left-6 text-warm-white/80 hover:text-warm-white z-50 p-2 bg-matte-black/60 rounded-full border border-warm-white/10"
                aria-label="Previous image"
              >
                <ChevronLeft className="w-8 h-8" />
              </button>
            )}

            {/* Image */}
            <motion.div
              key={lightboxIndex}
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="max-w-4xl flex flex-col items-center gap-4"
              onClick={(e) => e.stopPropagation()}
            >
              <LightboxImage
                src={filteredItems[lightboxIndex].imageUrl}
                alt={filteredItems[lightboxIndex].alt || 'Gallery image'}
              />
              <div className="text-center px-4">
                {filteredItems[lightboxIndex].category && (
                  <span className="text-[10px] uppercase tracking-widest text-soft-gold font-sans font-semibold block mb-1">
                    {filteredItems[lightboxIndex].category.replace(/-/g, ' ')}
                  </span>
                )}
                {filteredItems[lightboxIndex].alt && (
                  <p className="text-warm-white text-sm font-sans font-light max-w-xl">
                    {filteredItems[lightboxIndex].alt}
                  </p>
                )}
                <p className="text-stone-grey text-xs font-sans mt-2">
                  {lightboxIndex + 1} / {filteredItems.length}
                </p>
              </div>
            </motion.div>

            {/* Next */}
            {filteredItems.length > 1 && (
              <button
                onClick={(e) => { e.stopPropagation(); handleNext(); }}
                className="absolute right-6 text-warm-white/80 hover:text-warm-white z-50 p-2 bg-matte-black/60 rounded-full border border-warm-white/10"
                aria-label="Next image"
              >
                <ChevronRight className="w-8 h-8" />
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
