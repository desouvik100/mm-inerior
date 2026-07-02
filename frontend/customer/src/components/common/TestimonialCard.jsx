/**
 * TestimonialCard — displays a single customer testimonial with star rating,
 * review text, customer name, and optional customer image.
 *
 * Props (testimonial object fields):
 *   _id            {string}  MongoDB document ID
 *   customerName   {string}  Customer's full name
 *   rating         {number}  Rating from 1 to 5
 *   reviewText     {string}  Review content
 *   customerImage  {string}  Optional image URL
 */
export default function TestimonialCard({ customerName, rating, reviewText, customerImage }) {
  const clampedRating = Math.min(5, Math.max(1, Math.round(rating ?? 0)));

  // Generate initials from customer name for image fallback
  const initials = (customerName ?? '')
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const handleImageError = (e) => {
    e.currentTarget.style.display = 'none';
    const fallback = e.currentTarget.nextElementSibling;
    if (fallback) fallback.style.display = 'flex';
  };

  return (
    <article className="group flex flex-col h-full bg-white dark:bg-zinc-900/60 border border-gray-200/50 dark:border-zinc-800/80 rounded-2xl shadow-[0_4px_20px_-4px_rgba(0,0,0,0.04)] hover:shadow-[0_20px_40px_-10px_rgba(0,0,0,0.08)] dark:hover:shadow-[0_20px_40px_-10px_rgba(0,0,0,0.4)] transition-all duration-500 p-8 select-none hover:-translate-y-1">
      {/* Star rating */}
      <div className="flex gap-1 mb-5" role="img" aria-label={`Rating: ${clampedRating} out of 5 stars`}>
        {Array.from({ length: 5 }).map((_, i) => (
          <span
            key={i}
            className={
              i < clampedRating
                ? 'text-soft-gold text-lg leading-none'
                : 'text-gray-200 dark:text-zinc-700 text-lg leading-none'
            }
            aria-hidden="true"
          >
            ★
          </span>
        ))}
      </div>

      {/* Review text */}
      <blockquote className="flex-grow text-charcoal/80 dark:text-stone-grey text-sm font-sans font-light leading-relaxed italic mb-6">
        &ldquo;{reviewText}&rdquo;
      </blockquote>

      {/* Customer info */}
      <div className="flex items-center gap-4 pt-5 border-t border-gray-100 dark:border-zinc-800/80">
        {/* Avatar */}
        <div className="relative w-12 h-12 rounded-full overflow-hidden flex-shrink-0 bg-soft-gold/10">
          {customerImage ? (
            <img
              src={customerImage}
              alt={customerName}
              onError={handleImageError}
              className="w-12 h-12 object-cover rounded-full"
            />
          ) : null}
          {/* Initials fallback — shown when no image or image fails */}
          <div
            className="absolute inset-0 flex items-center justify-center bg-soft-gold text-matte-black font-semibold text-xs rounded-full"
            style={{ display: customerImage ? 'none' : 'flex' }}
            aria-hidden="true"
          >
            {initials}
          </div>
        </div>

        <p className="font-serif text-base font-bold text-charcoal dark:text-warm-white transition-colors duration-300">
          {customerName}
        </p>
      </div>
    </article>
  );
}
