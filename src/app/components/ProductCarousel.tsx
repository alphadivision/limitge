'use client';

import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import AppImage from '@/components/ui/AppImage';
import { Product } from './adminData';

interface Props {
  products: Product[];
  sliderInterval?: number; // seconds
}

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function getTimeLeft(endsAt: string): TimeLeft {
  const diff = Math.max(0, new Date(endsAt).getTime() - Date.now());
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

function pad(n: number) {
  return String(n).padStart(2, '0');
}

// ─── Image Modal ─────────────────────────────────────────────────────────────
function ImageModal({ product, onClose }: { product: Product; onClose: () => void }) {
  const sizes = (product.sizes ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  // touch tracking for swipe dismiss
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  // double-tap tracking
  const lastTapRef = useRef<number>(0);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onClose]);

  function handleTouchStart(e: React.TouchEvent) {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  }

  function handleTouchEnd(e: React.TouchEvent) {
    if (touchStartX.current === null || touchStartY.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    const dy = e.changedTouches[0].clientY - touchStartY.current;
    // swipe left or right: horizontal movement > 60px and more horizontal than vertical
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)) {
      onClose();
    }
    touchStartX.current = null;
    touchStartY.current = null;
  }

  function handleDoubleTap() {
    const now = Date.now();
    if (now - lastTapRef.current < 300) {
      onClose();
    }
    lastTapRef.current = now;
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 backdrop-blur-md p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl overflow-hidden glass-card animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-black/60 flex items-center justify-center text-white hover:bg-black/80 transition-colors"
          aria-label="Close image"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
          >
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>

        {/* Scrollable content */}
        <div className="overflow-y-auto flex-1">
          {/* Full image — swipe or double-tap to close */}
          <div
            className="relative w-full flex-shrink-0 select-none"
            style={{ aspectRatio: '4/3', maxHeight: '55vh' }}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            onClick={handleDoubleTap}
          >
            <img
              src={product.imageUrl}
              alt={product.title}
              className="w-full h-full object-cover"
              draggable={false}
            />
            {product.discountPercent > 0 && (
              <div className="absolute top-3 left-3">
                <div className="bg-primary text-primary-foreground font-bold text-sm px-3 py-1 rounded-full shadow-lg">
                  -{product.discountPercent}% OFF
                </div>
              </div>
            )}
          </div>

          {/* Info area */}
          <div className="p-5 space-y-3">
            <h2 className="font-display text-lg text-foreground leading-tight">{product.title}</h2>

            {product.description && (
              <p className="text-muted-foreground text-sm leading-relaxed">{product.description}</p>
            )}

            {sizes.length > 0 && (
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2 font-medium">
                  Available Sizes
                </p>
                <div className="flex flex-wrap gap-2">
                  {sizes.map((s) => (
                    <span
                      key={s}
                      className="px-3 py-1.5 rounded-lg bg-primary/15 border border-primary/30 text-primary text-sm font-semibold"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-center justify-between pt-1">
              <div>
                <div className="text-primary font-display text-2xl font-bold">
                  {product.currency}
                  {product.price}
                </div>
              </div>
              <a
                href={product.orderLink}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground font-semibold text-sm hover:bg-accent transition-colors"
              >
                Order Now
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M5 12h14m-7-7l7 7-7 7" />
                </svg>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Main Carousel ────────────────────────────────────────────────────────────
export default function ProductCarousel({ products, sliderInterval = 5 }: Props) {
  const activeProducts = useMemo(() => products.filter((p) => p.isActive), [products]);
  const [current, setCurrent] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [progressKey, setProgressKey] = useState(0);
  const [timeLeft, setTimeLeft] = useState<TimeLeft>({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [tickSec, setTickSec] = useState(false);
  const [modalProduct, setModalProduct] = useState<Product | null>(null);

  const autoplayRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const touchStartX = useRef<number | null>(null);

  const total = activeProducts.length;
  const intervalMs = (sliderInterval ?? 5) * 1000;

  // Update countdown for current slide
  useEffect(() => {
    if (!activeProducts[current]) return;
    setTimeLeft(getTimeLeft(activeProducts[current].saleEndsAt));
    const interval = setInterval(() => {
      setTimeLeft(getTimeLeft(activeProducts[current].saleEndsAt));
      setTickSec(true);
      setTimeout(() => setTickSec(false), 200);
    }, 1000);
    return () => clearInterval(interval);
  }, [current, activeProducts]);

  const goTo = useCallback(
    (index: number) => {
      if (isTransitioning || total === 0) return;
      setIsTransitioning(true);
      setCurrent(index);
      setProgressKey((k) => k + 1);
      setTimeout(() => setIsTransitioning(false), 550);
    },
    [isTransitioning, total]
  );

  const next = useCallback(() => {
    goTo((current + 1) % total);
  }, [current, total, goTo]);

  const prev = useCallback(() => {
    goTo((current - 1 + total) % total);
  }, [current, total, goTo]);

  // Autoplay — respects sliderInterval
  useEffect(() => {
    if (total <= 1) return;
    autoplayRef.current = setInterval(next, intervalMs);
    return () => {
      if (autoplayRef.current) clearInterval(autoplayRef.current);
    };
  }, [next, total, intervalMs]);

  const resetAutoplay = useCallback(() => {
    if (autoplayRef.current) clearInterval(autoplayRef.current);
    if (total > 1) autoplayRef.current = setInterval(next, intervalMs);
    setProgressKey((k) => k + 1);
  }, [next, total, intervalMs]);

  const handlePrev = () => {
    prev();
    resetAutoplay();
  };
  const handleNext = () => {
    next();
    resetAutoplay();
  };
  const handleDot = (i: number) => {
    if (i === current) return;
    goTo(i);
    resetAutoplay();
  };

  // Touch/swipe
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) {
      if (diff > 0) handleNext();
      else handlePrev();
    }
    touchStartX.current = null;
  };

  if (total === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 text-center py-16">
        <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
          <svg
            width="28"
            height="28"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            className="text-muted-foreground"
          >
            <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
            <line x1="8" y1="21" x2="16" y2="21" />
            <line x1="12" y1="17" x2="12" y2="21" />
          </svg>
        </div>
        <p className="text-muted-foreground text-sm">
          No active products. Open admin panel to add products.
        </p>
      </div>
    );
  }

  return (
    <>
      <div
        className="w-full max-w-5xl mx-auto flex flex-col items-center gap-3 md:gap-4 pb-6 md:pb-0"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {/* Scroll-style sliding track */}
        <div className="w-full overflow-hidden rounded-2xl md:rounded-3xl relative">
          {/* Progress bar */}
          {total > 1 && (
            <div className="absolute top-0 left-0 right-0 h-0.5 bg-border/40 z-20">
              <div
                key={progressKey}
                className="h-full bg-primary progress-bar-inner origin-left"
                style={{ animationDuration: `${intervalMs}ms` }}
              />
            </div>
          )}

          {/* Sliding strip */}
          <div
            className="flex"
            style={{
              transform: `translateX(-${current * 100}%)`,
              transition: 'transform 0.55s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
              willChange: 'transform',
            }}
          >
            {activeProducts.map((product, idx) => {
              const originalPrice =
                product.discountPercent > 0
                  ? Math.round(product.price / (1 - product.discountPercent / 100))
                  : null;
              const stockUrgency =
                product.stockCount <= 3
                  ? 'text-red-400'
                  : product.stockCount <= 8
                    ? 'text-amber-400'
                    : 'text-green-400';
              const isActive = idx === current;

              return (
                <div
                  key={product.id ?? idx}
                  className="w-full flex-shrink-0"
                  aria-hidden={!isActive}
                >
                  <div className="glass-card glow-border relative">
                    <div className="flex flex-col md:flex-row">
                      {/* Image — clickable to open modal */}
                      <div
                        className="relative md:w-1/2 h-48 sm:h-56 md:h-auto md:min-h-[360px] overflow-hidden group flex-shrink-0 cursor-pointer"
                        onClick={() => setModalProduct(product)}
                        role="button"
                        aria-label={`View full image of ${product.title}`}
                      >
                        <AppImage
                          src={product.imageUrl}
                          alt={product.title}
                          fill
                          sizes="(max-width: 768px) 100vw, 50vw"
                          className="object-cover transition-transform duration-700 group-hover:scale-105"
                          priority={idx === 0}
                        />
                        {/* Gradient overlay */}
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-card/80 hidden md:block" />
                        <div className="absolute inset-0 bg-gradient-to-t from-card/60 via-transparent to-transparent md:hidden" />

                        {/* Zoom hint overlay */}
                        <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <div className="w-10 h-10 rounded-full bg-black/60 flex items-center justify-center">
                            <svg
                              width="18"
                              height="18"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="white"
                              strokeWidth="2"
                            >
                              <circle cx="11" cy="11" r="8" />
                              <path d="m21 21-4.35-4.35" />
                              <path d="M11 8v6M8 11h6" />
                            </svg>
                          </div>
                        </div>

                        {/* Discount badge */}
                        {product.discountPercent > 0 && (
                          <div className="absolute top-3 left-3 z-10">
                            <div className="bg-primary text-primary-foreground font-bold text-xs sm:text-sm px-2 sm:px-3 py-1 rounded-full shadow-lg">
                              -{product.discountPercent}% OFF
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Content */}
                      <div className="md:w-1/2 flex flex-col justify-between p-4 sm:p-5 md:p-8 gap-3 md:gap-4">
                        {/* Title */}
                        <div>
                          <p className="text-muted-foreground text-xs uppercase tracking-widest mb-1 font-sans">
                            Limited Drop
                          </p>
                          <h1 className="font-display text-lg sm:text-xl md:text-2xl lg:text-3xl text-foreground leading-tight">
                            {product.title}
                          </h1>
                        </div>

                        {/* Countdown — only render for active slide */}
                        {isActive && (
                          <div className="glass-card-light rounded-xl p-3 sm:p-3 md:p-4">
                            <div className="flex items-center gap-2 mb-2 sm:mb-3">
                              <svg
                                width="13"
                                height="13"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                className="text-primary flex-shrink-0"
                              >
                                <circle cx="12" cy="12" r="10" />
                                <polyline points="12 6 12 12 16 14" />
                              </svg>
                              <span className="text-xs text-primary font-semibold uppercase tracking-wider">
                                {product.discountPercent > 0
                                  ? `${product.discountPercent}% OFF — Sale Ends In`
                                  : 'Offer Ends In'}
                              </span>
                            </div>
                            <div className="grid grid-cols-4 gap-1 sm:gap-2">
                              {[
                                { label: 'Days', value: timeLeft.days },
                                { label: 'Hrs', value: timeLeft.hours },
                                { label: 'Min', value: timeLeft.minutes },
                                { label: 'Sec', value: timeLeft.seconds },
                              ].map(({ label, value }, i) => (
                                <div key={label} className="text-center">
                                  <div
                                    className={`bg-muted rounded-lg py-1.5 sm:py-2 px-1 font-display text-base sm:text-lg md:text-xl font-semibold text-foreground ${i === 3 && tickSec ? 'animate-tick-pop' : ''}`}
                                  >
                                    {pad(value)}
                                  </div>
                                  <div className="text-muted-foreground text-xs mt-0.5">
                                    {label}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Countdown placeholder for non-active slides */}
                        {!isActive && (
                          <div
                            className="glass-card-light rounded-xl p-3 sm:p-3 md:p-4 opacity-0 pointer-events-none"
                            aria-hidden
                          >
                            <div className="flex items-center gap-2 mb-2 sm:mb-3">
                              <div className="w-3.5 h-3.5" />
                              <span className="text-xs">&nbsp;</span>
                            </div>
                            <div className="grid grid-cols-4 gap-1 sm:gap-2">
                              {['Days', 'Hrs', 'Min', 'Sec'].map((label) => (
                                <div key={label} className="text-center">
                                  <div className="bg-muted rounded-lg py-1.5 sm:py-2 px-1 font-display text-base sm:text-lg md:text-xl font-semibold">
                                    00
                                  </div>
                                  <div className="text-xs mt-0.5">{label}</div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Stock + Price */}
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div
                              className={`w-2 h-2 rounded-full ${product.stockCount <= 3 ? 'bg-red-400' : product.stockCount <= 8 ? 'bg-amber-400' : 'bg-green-400'} animate-pulse`}
                            />
                            <span className={`text-xs sm:text-sm font-semibold ${stockUrgency}`}>
                              Only {product.stockCount} left
                            </span>
                          </div>
                          <div className="text-right">
                            {originalPrice && (
                              <div className="text-muted-foreground text-xs sm:text-sm line-through">
                                {product.currency}
                                {originalPrice}
                              </div>
                            )}
                            <div className="text-primary font-display text-xl sm:text-2xl md:text-3xl font-bold">
                              {product.currency}
                              {product.price}
                            </div>
                          </div>
                        </div>

                        {/* Order CTA */}
                        <a
                          href={product.orderLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group relative overflow-hidden w-full flex items-center justify-center gap-2 sm:gap-3 py-3.5 sm:py-4 md:py-4 rounded-xl bg-primary text-primary-foreground font-semibold text-sm md:text-base tracking-wide transition-all duration-300 hover:bg-accent hover:shadow-[0_0_30px_rgba(200,169,110,0.4)] active:scale-[0.98]"
                        >
                          <svg
                            width="18"
                            height="18"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            className="flex-shrink-0 transition-transform duration-300 group-hover:scale-110"
                          >
                            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                          </svg>
                          Order Now
                          <svg
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            className="transition-transform duration-300 group-hover:translate-x-1"
                          >
                            <path d="M5 12h14m-7-7l7 7-7 7" />
                          </svg>
                          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Navigation */}
        {total > 1 && (
          <div className="flex items-center gap-6">
            <button
              onClick={handlePrev}
              className="w-10 h-10 rounded-full glass-card-light flex items-center justify-center text-muted-foreground hover:text-primary hover:glow-border-active transition-all duration-300 active:scale-90"
              aria-label="Previous product"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M15 18l-6-6 6-6" />
              </svg>
            </button>

            <div className="flex items-center gap-2">
              {activeProducts.map((_, i) => (
                <button
                  key={i}
                  onClick={() => handleDot(i)}
                  aria-label={`Go to product ${i + 1}`}
                  className="transition-all duration-300"
                  style={{
                    width: i === current ? '24px' : '8px',
                    height: '8px',
                    borderRadius: '4px',
                    background: i === current ? 'var(--primary)' : 'var(--border)',
                    boxShadow: i === current ? '0 0 8px rgba(200,169,110,0.5)' : 'none',
                  }}
                />
              ))}
            </div>

            <button
              onClick={handleNext}
              className="w-10 h-10 rounded-full glass-card-light flex items-center justify-center text-muted-foreground hover:text-primary transition-all duration-300 active:scale-90"
              aria-label="Next product"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M9 18l6-6-6-6" />
              </svg>
            </button>
          </div>
        )}

        {/* Slide counter */}
        {total > 1 && (
          <p className="text-muted-foreground text-xs tracking-widest">
            {String(current + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
          </p>
        )}
      </div>

      {/* Image modal */}
      {modalProduct && <ImageModal product={modalProduct} onClose={() => setModalProduct(null)} />}
    </>
  );
}
