import { useEffect, useState } from 'react';
import { Expand, X } from 'lucide-react';
import { GMR_KIOSK_GALLERY, type KioskShowcasePhoto } from '../data/citraahaData';
import { ParallaxImageFrame } from './ParallaxImageFrame';

const HYGIENE_HIGHLIGHTS = [
  { metric: '0', title: 'Hand contact', note: 'Sealed automatic extraction' },
  { metric: '3 hr', title: 'Thermal flush', note: '82°C CIP sanitization cycle' },
  { metric: '100%', title: 'Odor sealed', note: 'Closed under-counter peel chute' },
  { metric: '360°', title: 'Open glass', note: 'Pressed live before your eyes' },
];

export function GmrHygieneSection() {
  const [lightboxPhoto, setLightboxPhoto] = useState<KioskShowcasePhoto | null>(null);

  useEffect(() => {
    if (!lightboxPhoto) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setLightboxPhoto(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxPhoto]);

  return (
    <section id="gmr-hygiene" className="relative py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Centered Minimalist Heading */}
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold text-[#15803D]">
            Design
          </p>
          <h2 className="mt-2 text-4xl font-semibold tracking-tight text-[#111814] sm:text-5xl">
            Engineered to be seen.
          </h2>
        </div>

        {/* 3-Column Real Citraaha: Droplet Kiosk Visual Gallery */}
        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          {GMR_KIOSK_GALLERY.map((photo, idx) => (
            <figure
              key={photo.id}
              className="group flex flex-col overflow-hidden rounded-3xl bg-[#F5F5F7]"
            >
              <div className="relative">
                <ParallaxImageFrame
                  src={photo.src}
                  alt={photo.alt}
                  fallbackTitle={photo.title}
                  intensity={18 + idx * 5}
                  className="aspect-[3/4] w-full"
                  imgClassName={photo.objectPosition ?? 'object-center'}
                />
                <button
                  type="button"
                  onClick={() => setLightboxPhoto(photo)}
                  aria-label={`View full photo: ${photo.title}`}
                  className="absolute right-3.5 bottom-3.5 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-[#111814] shadow-xs transition-colors hover:bg-white hover:text-[#F5821F]"
                >
                  <Expand className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <figcaption className="flex items-center justify-between gap-3 px-5 py-4">
                <span className="text-sm font-semibold text-[#111814]">{photo.title}</span>
                <span className="text-xs font-semibold text-[#F5821F] tabular-nums">
                  {photo.index}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>

        {/* 4 Ultra-Minimal Sculptural Hygiene Tiles */}
        <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
          {HYGIENE_HIGHLIGHTS.map((item) => (
            <div
              key={item.title}
              className="rounded-3xl bg-[#F5F5F7] p-6 text-center sm:p-7"
            >
              <p className="font-[var(--font-display)] text-3xl font-semibold text-[#111814] tabular-nums sm:text-4xl">
                {item.metric}
              </p>
              <p className="mt-2 text-sm font-semibold text-[#111814]">{item.title}</p>
              <p className="mt-1 text-xs text-[#66706A]">{item.note}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Full-Resolution Kiosk Lightbox */}
      {lightboxPhoto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightboxPhoto.title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#111814]/80 p-4"
          onClick={() => setLightboxPhoto(null)}
        >
          <div
            className="relative flex max-h-[92vh] max-w-2xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxPhoto(null)}
              aria-label="Close full photo"
              className="absolute top-3 right-3 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-[#111814] shadow-xs hover:bg-white"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={lightboxPhoto.src}
              alt={lightboxPhoto.alt}
              referrerPolicy="no-referrer"
              className="max-h-[78vh] w-full bg-[#111814] object-contain"
            />
            <div className="px-5 py-4">
              <p className="text-sm font-semibold text-[#111814]">{lightboxPhoto.title}</p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
