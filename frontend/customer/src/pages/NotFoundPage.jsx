import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] px-4 text-center">
      <h1 className="text-8xl font-bold text-gold mb-4">404</h1>
      <h2 className="text-2xl font-semibold text-warm-white mb-2">Page Not Found</h2>
      <p className="text-warm-white/60 mb-8 max-w-md">
        The page you are looking for doesn't exist or has been moved.
      </p>
      <Link
        to="/"
        className="px-6 py-3 bg-gold text-matte-black font-semibold rounded hover:bg-gold/80 transition-colors"
      >
        Back to Home
      </Link>
    </div>
  );
}
