import { useEffect, useState } from 'react';
import { assetUrl, ORCHARD_IMAGE } from '../data/citraahaData';
import { type ProcessStageIndex, WebGLLiquidProcess } from './WebGLLiquidProcess';

interface VisualStep {
  index: ProcessStageIndex;
  code: string;
  label: string;
  metric: string;
  caption: string;
  image: string;
  imageAlt: string;
}

const VISUAL_STEPS: VisualStep[] = [
  {
    index: 0,
    code: '01',
    label: 'Pick',
    metric: '12°+ Brix',
    caption: 'Tree-ripened whole oranges.',
    image: ORCHARD_IMAGE.src,
    imageAlt: ORCHARD_IMAGE.alt,
  },
  {
    index: 1,
    code: '02',
    label: 'Ozone Wash',
    metric: '4°C Rinse',
    caption: '3-stage touch-free sanitization.',
    image: assetUrl('src/assets/images/menu_orchard_pulp_1797533447347.jpg'),
    imageAlt: 'Fresh cold-washed oranges ready for hygienic pressing',
  },
  {
    index: 2,
    code: '03',
    label: 'Live Press',
    metric: '< 45 sec',
    caption: 'Peel-free automated extraction.',
    image: assetUrl('assets/aistudio/IMG_0750_copy_318ff414.jpg'),
    imageAlt: 'Citraaha: droplet kiosk pressing fresh whole oranges live',
  },
  {
    index: 3,
    code: '04',
    label: 'Seal & Go',
    metric: '0g Added',
    caption: 'Tamper-evident chilled pour.',
    image: assetUrl('src/assets/images/menu_travel_carafe_1797533448723.jpg'),
    imageAlt: 'Sealed chilled Citraaha: fresh orange juice travel bottle',
  },
];

export function VisualProcessSection() {
  const [activeStage, setActiveStage] = useState<ProcessStageIndex>(2);
  const [autoPlay, setAutoPlay] = useState(true);

  useEffect(() => {
    if (!autoPlay) return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    const timer = window.setInterval(() => {
      setActiveStage((prev) => ((prev + 1) % 4) as ProcessStageIndex);
    }, 4600);
    return () => window.clearInterval(timer);
  }, [autoPlay]);

  const current = VISUAL_STEPS[activeStage];

  const handleSelectStage = (idx: ProcessStageIndex) => {
    setAutoPlay(false);
    setActiveStage(idx);
  };

  return (
    <section id="process" className="relative py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Minimalist Apple-Style Centered Heading */}
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold text-[#15803D]">From grove to gate</p>
          <h2 className="mt-2 text-4xl font-semibold tracking-tight text-[#111814] sm:text-5xl">
            Watch pure happen.
          </h2>
        </div>

        {/* Main Interactive Visual Stage: 3D WebGL Liquid Left + Real Photo Right */}
        <div className="mt-12 overflow-hidden rounded-3xl bg-[#F5F5F7]">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Live Interactive 3D WebGL Liquid Stage */}
            <div className="relative h-[380px] sm:h-[460px] lg:col-span-7 lg:h-[540px]">
              <WebGLLiquidProcess activeStage={activeStage} />

              {/* Crisp Minimal Top-Left Stage Metric (solid bg, zero backdrop-blur over WebGL) */}
              <div className="pointer-events-none absolute top-5 left-5 rounded-2xl bg-white/95 px-4 py-2.5 shadow-xs">
                <p className="text-xs font-semibold text-[#15803D] tabular-nums">
                  {current.code} · {current.label}
                </p>
                <p className="mt-0.5 font-[var(--font-display)] text-2xl font-semibold text-[#111814] tabular-nums">
                  {current.metric}
                </p>
              </div>
            </div>

            {/* Synchronized Editorial Photo Column */}
            <div className="relative flex flex-col justify-between bg-white/80 p-5 sm:p-6 lg:col-span-5">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-[#ECEEEB] lg:aspect-auto lg:flex-1">
                {VISUAL_STEPS.map((step) => (
                  <img
                    key={step.code}
                    src={step.image}
                    alt={step.imageAlt}
                    referrerPolicy="no-referrer"
                    className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
                      step.index === activeStage ? 'opacity-100' : 'opacity-0 pointer-events-none'
                    }`}
                  />
                ))}
              </div>

              <div className="mt-5 flex items-end justify-between gap-4">
                <div>
                  <p className="font-[var(--font-display)] text-2xl font-semibold text-[#111814]">
                    {current.label}
                  </p>
                  <p className="mt-1 text-sm text-[#66706A]">{current.caption}</p>
                </div>
                <span className="font-[var(--font-display)] text-xl font-semibold text-[#F5821F] tabular-nums shrink-0">
                  {current.code} / 04
                </span>
              </div>
            </div>
          </div>

          {/* Sleek Apple-Style Bottom 4-Step Visual Switcher */}
          <div className="border-t border-[#E7E9E6] bg-white px-4 py-4 sm:px-6">
            <div
              role="tablist"
              aria-label="Fresh extraction visual process steps"
              className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3"
            >
              {VISUAL_STEPS.map((step) => {
                const isActive = step.index === activeStage;
                return (
                  <button
                    key={step.code}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleSelectStage(step.index)}
                    className={`flex min-h-[48px] items-center justify-between rounded-xl px-4 py-2.5 text-left transition-colors duration-150 ${
                      isActive
                        ? 'bg-[#111814] text-white'
                        : 'bg-[#F5F5F7] text-[#111814] hover:bg-[#EAECE9]'
                    }`}
                  >
                    <span className="text-sm font-semibold whitespace-nowrap">{step.label}</span>
                    <span
                      className={`text-xs font-semibold tabular-nums whitespace-nowrap ${
                        isActive ? 'text-[#FF9E44]' : 'text-[#66706A]'
                      }`}
                    >
                      {step.code}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
