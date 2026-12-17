import { useEffect, useState } from 'react';
import { ChevronRight, X } from 'lucide-react';
import { SIGNATURE_POURS, type SignaturePour } from '../data/citraahaData';

export function SignatureMenuSection() {
  const [selectedPour, setSelectedPour] = useState<SignaturePour | null>(null);
  const [selectedSizeIndex, setSelectedSizeIndex] = useState(1);
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});

  const openPour = (pour: SignaturePour) => {
    setSelectedPour(pour);
    setSelectedSizeIndex(pour.sizes.length > 1 ? 1 : 0);
  };

  useEffect(() => {
    if (!selectedPour) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSelectedPour(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedPour]);

  const activeSize = selectedPour
    ? selectedPour.sizes[Math.min(selectedSizeIndex, selectedPour.sizes.length - 1)]
    : null;

  return (
    <section id="menu" className="relative py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Centered Minimalist Heading */}
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold text-[#F5821F]">Only Fresh Orange Juice</p>
          <h2 className="mt-2 text-4xl font-semibold tracking-tight text-[#111814] sm:text-5xl">
            Three ways to pour.
          </h2>
        </div>

        {/* 3 Borderless Apple-Style Product Cards */}
        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          {SIGNATURE_POURS.map((pour) => {
            const defaultSize = pour.sizes[Math.min(1, pour.sizes.length - 1)];
            const broken = imgErrors[pour.id];

            return (
              <button
                key={pour.id}
                type="button"
                onClick={() => openPour(pour)}
                className="group flex flex-col overflow-hidden rounded-3xl bg-[#F5F5F7] text-left transition-transform duration-200 hover:-translate-y-1"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-white">
                  {broken ? (
                    <div className="flex h-full w-full items-center justify-center bg-[#FFF6EB] p-6">
                      <span className="font-[var(--font-display)] text-lg font-semibold text-[#111814]">
                        {pour.name}
                      </span>
                    </div>
                  ) : (
                    <img
                      src={pour.image}
                      alt={pour.imageAlt}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      onError={() =>
                        setImgErrors((prev) => ({ ...prev, [pour.id]: true }))
                      }
                      className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                    />
                  )}
                </div>

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <h3 className="text-xl font-semibold tracking-tight text-[#111814]">
                      {pour.name}
                    </h3>
                    <p className="mt-1 text-sm text-[#66706A]">{pour.subtitle}</p>
                  </div>

                  <div className="mt-5 flex items-center justify-between text-xs font-semibold">
                    <span className="text-[#15803D] tabular-nums">
                      {defaultSize.orangesCount} oranges · {defaultSize.label}
                    </span>
                    <span className="inline-flex items-center gap-0.5 text-[#F5821F] group-hover:text-[#D9660A]">
                      Details
                      <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Minimalist Interactive Pour Spec Modal */}
      {selectedPour && activeSize && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pour-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#111814]/55 p-4"
          onClick={() => setSelectedPour(null)}
        >
          <div
            className="w-full max-w-lg overflow-hidden rounded-3xl bg-white shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="relative aspect-[16/10] w-full bg-[#F5F5F7]">
              <img
                src={selectedPour.image}
                alt={selectedPour.imageAlt}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                onClick={() => setSelectedPour(null)}
                aria-label="Close pour details"
                className="absolute top-3 right-3 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-[#111814] shadow-xs transition-colors hover:bg-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6">
              <p className="text-xs font-semibold text-[#15803D] tabular-nums">
                {selectedPour.varietal} · {selectedPour.brixRange}
              </p>
              <h3
                id="pour-modal-title"
                className="mt-1 text-2xl font-semibold text-[#111814]"
              >
                {selectedPour.name}
              </h3>

              {/* Size Selector */}
              <div className="mt-5 flex flex-wrap gap-2">
                {selectedPour.sizes.map((sizeOption, index) => {
                  const isSelected = index === selectedSizeIndex;
                  return (
                    <button
                      key={sizeOption.label}
                      type="button"
                      onClick={() => setSelectedSizeIndex(index)}
                      className={`min-h-[40px] rounded-full px-4 py-1.5 text-xs font-semibold transition-colors tabular-nums whitespace-nowrap shrink-0 ${
                        isSelected
                          ? 'bg-[#111814] text-white'
                          : 'bg-[#F5F5F7] text-[#66706A] hover:text-[#111814]'
                      }`}
                    >
                      {sizeOption.label}
                    </button>
                  );
                })}
              </div>

              {/* Clean 4-Metric Visual Grid */}
              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-2xl bg-[#F5F5F7] p-3 text-center">
                  <p className="font-[var(--font-display)] text-2xl font-semibold text-[#111814] tabular-nums">
                    {activeSize.orangesCount}
                  </p>
                  <p className="text-[11px] font-medium text-[#66706A]">Oranges</p>
                </div>
                <div className="rounded-2xl bg-[#F5F5F7] p-3 text-center">
                  <p className="font-[var(--font-display)] text-2xl font-semibold text-[#15803D] tabular-nums">
                    {activeSize.vitaminCPct}%
                  </p>
                  <p className="text-[11px] font-medium text-[#66706A]">Vitamin C</p>
                </div>
                <div className="rounded-2xl bg-[#F5F5F7] p-3 text-center">
                  <p className="font-[var(--font-display)] text-2xl font-semibold text-[#111814] tabular-nums">
                    {activeSize.caloriesKcal}
                  </p>
                  <p className="text-[11px] font-medium text-[#66706A]">kcal</p>
                </div>
                <div className="rounded-2xl bg-[#F5F5F7] p-3 text-center">
                  <p className="font-[var(--font-display)] text-2xl font-semibold text-[#F5821F] tabular-nums">
                    {activeSize.pressSeconds}s
                  </p>
                  <p className="text-[11px] font-medium text-[#66706A]">Press time</p>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between pt-1">
                <span className="text-xs font-medium text-[#66706A]">
                  100% Orange · 0g Added Sugar
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedPour(null)}
                  className="inline-flex min-h-[40px] items-center justify-center rounded-full bg-[#F5821F] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#D9660A]"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
