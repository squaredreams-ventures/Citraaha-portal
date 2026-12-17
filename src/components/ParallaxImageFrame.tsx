import { useEffect, useRef, useState } from 'react';

interface ParallaxImageFrameProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  intensity?: number;
  fallbackTitle?: string;
  priority?: boolean;
}

export function ParallaxImageFrame({
  src,
  alt,
  className = '',
  imgClassName = '',
  intensity = 28,
  fallbackTitle = 'Citraaha Fresh Orange Juice',
  priority = false,
}: ParallaxImageFrameProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mediaRef = useRef<HTMLImageElement>(null);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reducedMotionQuery.matches || hasError) return;

    const isFinePointer = window.matchMedia('(pointer: fine)').matches;
    let rafId = 0;
    let pointerX = 0;
    let currentY = 0;
    let currentX = 0;

    const handlePointerMove = (event: PointerEvent) => {
      if (!isFinePointer) return;
      pointerX = (event.clientX / window.innerWidth - 0.5) * 2;
    };

    const updateFrame = () => {
      const container = containerRef.current;
      const media = mediaRef.current;
      if (container && media) {
        const rect = container.getBoundingClientRect();
        const viewportH = window.innerHeight || 800;
        if (rect.bottom >= -100 && rect.top <= viewportH + 100) {
          const progress = (rect.top + rect.height / 2 - viewportH / 2) / (viewportH + rect.height);
          const targetY = Math.max(-intensity, Math.min(intensity, progress * -intensity * 1.4));
          const targetX = isFinePointer ? pointerX * -6 : 0;

          currentY += (targetY - currentY) * 0.12;
          currentX += (targetX - currentX) * 0.08;

          media.style.transform = `translate3d(${currentX.toFixed(2)}px, ${currentY.toFixed(2)}px, 0) scale(1.09)`;
        }
      }
      rafId = window.requestAnimationFrame(updateFrame);
    };

    if (isFinePointer) {
      window.addEventListener('pointermove', handlePointerMove, { passive: true });
    }
    rafId = window.requestAnimationFrame(updateFrame);

    return () => {
      window.cancelAnimationFrame(rafId);
      if (isFinePointer) {
        window.removeEventListener('pointermove', handlePointerMove);
      }
    };
  }, [intensity, hasError]);

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden bg-[#F4F7F2] ${className}`}
    >
      {hasError ? (
        <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#FFF4EC] via-[#F8FAF6] to-[#EAF5ED] p-8 text-center">
          <svg
            className="h-12 w-12 text-[#EA580C]"
            viewBox="0 0 64 64"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="32" cy="32" r="24" stroke="currentColor" strokeWidth="2" />
            <circle cx="32" cy="32" r="18" stroke="currentColor" strokeWidth="1.2" strokeDasharray="3 4" />
            <path d="M32 14V50M14 32H50M19.3 19.3L44.7 44.7M44.7 19.3L19.3 44.7" stroke="currentColor" strokeWidth="1.2" />
          </svg>
          <p className="text-sm font-medium text-[#142018]">{fallbackTitle}</p>
        </div>
      ) : (
        <img
          ref={mediaRef}
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          loading={priority ? 'eager' : 'lazy'}
          onError={() => setHasError(true)}
          className={`parallax-layer h-full w-full object-cover will-change-transform ${imgClassName}`}
        />
      )}
    </div>
  );
}
