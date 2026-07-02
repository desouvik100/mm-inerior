/**
 * SkeletonLoader — animated placeholder component for loading states.
 *
 * Props:
 *  variant  'card' (default) | 'text-line' | 'hero'
 *  count    number of skeleton items to render (default: 1)
 */
const variantClasses = {
  card: 'animate-pulse bg-gray-200 dark:bg-gray-700 rounded-xl w-full h-64',
  'text-line': 'animate-pulse bg-gray-200 dark:bg-gray-700 rounded h-4 w-full',
  hero: 'animate-pulse bg-gray-200 dark:bg-gray-700 rounded-xl w-full h-[480px]',
};

export default function SkeletonLoader({ variant = 'card', count = 1 }) {
  const cls = variantClasses[variant] ?? variantClasses.card;

  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className={cls} aria-hidden="true" />
      ))}
    </>
  );
}
