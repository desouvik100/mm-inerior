import { useState, useRef, useCallback, useEffect } from 'react';

// Static placeholder images — Unsplash interior design photos
const BEFORE_IMAGE =
  'https://images.unsplash.com/photo-1484101403633-562f891dc89a?w=1200&q=80&auto=format&fit=crop';
const AFTER_IMAGE =
  'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=1200&q=80&auto=format&fit=crop';

export default function BeforeAfterSlider() {
  const [sliderPosition, setSliderPosition] = useState(50); // percentage
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef(null);

  // Compute new slider position from a pointer/touch X coordinate
  const updatePosition = useCallback((clientX) => {
    const container = containerRef.current;
    if (!container) return;
    const { left, width } = container.getBoundingClientRect();
    const x = Math.max(0, Math.min(clientX - left, width));
    const percentage = (x / width) * 100;
    setSliderPosition(Math.round(percentage * 10) / 10); // one decimal
  }, []);

  // ── Mouse events ──────────────────────────────────────────────
  const handleMouseDown = (e) => {
    e.preventDefault();
    setIsDragging(true);
    updatePosition(e.clientX);
  };

  // ── Touch events ──────────────────────────────────────────────
  const handleTouchStart = (e) => {
    setIsDragging(true);
    updatePosition(e.touches[0].clientX);
  };

  // Global move/up listeners so dragging outside the element still works
  useEffect(() => {
    if (!isDragging) return;

    const onMouseMove = (e) => updatePosition(e.clientX);
    const onTouchMove = (e) => updatePosition(e.touches[0].clientX);
    const stopDrag = () => setIsDragging(false);

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', stopDrag);
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', stopDrag);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', stopDrag);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', stopDrag);
    };
  }, [isDragging, updatePosition]);

  // Keyboard support — arrow keys nudge the divider
  const handleKeyDown = (e) => {
    if (e.key === 'ArrowLeft')
      setSliderPosition((p) => Math.max(0, p - 1));
    else if (e.key === 'ArrowRight')
      setSliderPosition((p) => Math.min(100, p + 1));
  };

  // Keep a CSS variable on the container that holds its pixel width
  // so the clipped "before" image can stretch to the full container size.
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const update = () =>
      container.style.setProperty('--slider-width', `${container.offsetWidth}px`);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(container);
    return () => ro.disconnect();
  }, []);

  return (
    <section
      className="py-24 bg-sand-light dark:bg-zinc-900/10 border-y border-gray-200/50 dark:border-zinc-800/40"
      aria-labelledby="before-after-heading"
    >
      <div className="max-w-7xl mx-auto px-6 md:px-12">

        {/* ── Section header ── */}
        <div className="flex flex-col items-center text-center gap-4 mb-14">
          <span className="font-sans text-xs font-semibold tracking-[0.2em] uppercase text-soft-gold">
            The Transformation
          </span>
          <h2
            id="before-after-heading"
            className="font-serif text-4xl md:text-5xl font-bold text-matte-black dark:text-warm-white leading-tight"
          >
            Before &amp; After
          </h2>
          <p className="font-sans text-base font-light text-stone-grey max-w-xl leading-relaxed">
            Drag the divider to reveal the remarkable difference our designers make — from bare walls to breathtaking interiors.
          </p>
          {/* Decorative rule */}
          <div className="flex items-center gap-3 mt-2" aria-hidden="true">
            <div className="h-px w-12 bg-soft-gold/40" />
            <div className="w-2 h-2 rounded-full bg-soft-gold" />
            <div className="h-px w-12 bg-soft-gold/40" />
          </div>
        </div>

        {/* ── Slider container ── */}
        <div
          ref={containerRef}
          className="relative overflow-hidden rounded-2xl shadow-2xl aspect-video select-none cursor-col-resize"
          role="slider"
          aria-label="Before and after image comparison. Use arrow keys to adjust."
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(sliderPosition)}
          tabIndex={0}
          onMouseDown={handleMouseDown}
          onTouchStart={handleTouchStart}
          onKeyDown={handleKeyDown}
        >
          {/* ── AFTER image (full width base layer) ── */}
          <img
            src={AFTER_IMAGE}
            alt="After interior design transformation"
            className="absolute inset-0 w-full h-full object-cover"
            draggable={false}
          />

          {/* ── BEFORE image (clipped to sliderPosition%) ── */}
          {/*
            Strategy: the clipping wrapper covers 0..sliderPosition% of the
            container width (overflow:hidden clips the image).
            The <img> inside is positioned absolute with left:0 and a width
            equal to the full container (100% relative to the nearest
            non-static ancestor = the container div via the portal trick below).
            Because the clipping wrapper itself is absolute inside the container,
            "100%" on the image refers to the clipping wrapper, not the container.
            So we use a CSS variable set on the container to pass the full pixel
            width down, falling back to a large fixed width.
          */}
          <div
            className="absolute inset-y-0 left-0 overflow-hidden"
            style={{ width: `${sliderPosition}%` }}
            aria-hidden="true"
          >
            <img
              src={BEFORE_IMAGE}
              alt="Before interior design transformation"
              className="absolute top-0 left-0 h-full object-cover object-left"
              style={{ width: 'var(--slider-width, 1200px)', maxWidth: 'none' }}
              draggable={false}
            />
          </div>

          {/* ── Label badges ── */}
          <span
            className="absolute top-4 left-4 font-sans text-xs font-bold tracking-widest uppercase
                       bg-black/50 text-white px-3 py-1 rounded-full backdrop-blur-sm pointer-events-none"
            aria-hidden="true"
          >
            Before
          </span>
          <span
            className="absolute top-4 right-4 font-sans text-xs font-bold tracking-widest uppercase
                       bg-soft-gold text-matte-black px-3 py-1 rounded-full pointer-events-none"
            aria-hidden="true"
          >
            After
          </span>

          {/* ── Divider line + handle ── */}
          <div
            className="absolute inset-y-0 z-20 flex flex-col items-center pointer-events-none"
            style={{ left: `${sliderPosition}%`, transform: 'translateX(-50%)' }}
            aria-hidden="true"
          >
            {/* Vertical line */}
            <div className="flex-1 w-0.5 bg-white/90 shadow-[0_0_8px_rgba(0,0,0,0.5)]" />

            {/* Circular handle */}
            <div
              className="flex-shrink-0 w-11 h-11 rounded-full bg-white shadow-xl
                         flex items-center justify-center gap-0.5
                         border-2 border-soft-gold"
            >
              {/* Left chevron */}
              <svg className="w-4 h-4 text-soft-gold flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="15 18 9 12 15 6" />
              </svg>
              {/* Right chevron */}
              <svg className="w-4 h-4 text-soft-gold flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </div>

            {/* Vertical line (bottom half) */}
            <div className="flex-1 w-0.5 bg-white/90 shadow-[0_0_8px_rgba(0,0,0,0.5)]" />
          </div>
        </div>

        {/* ── Hint text ── */}
        <p
          className="mt-5 text-center font-sans text-xs text-stone-grey"
          aria-hidden="true"
        >
          ← Drag the handle to compare →
        </p>
      </div>
    </section>
  );
}
