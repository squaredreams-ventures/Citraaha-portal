import { ChevronRight } from 'lucide-react';
import { HERO_IMAGE, HERO_POUR_IMAGE } from '../data/citraahaData';
import { ParallaxImageFrame } from './ParallaxImageFrame';

const HERO_METRICS = [
  { value: '100%', label: 'Pure orange' },
  { value: '0 g', label: 'Added sugar' },
  { value: '45 s', label: 'Pressed live' },
  { value: '4°C', label: 'Cold-washed' },
];

export function HeroSection() {
  return (
    <section id="top" className="relative pt-12 pb-16 sm:pt-16 sm:pb-24 lg:pt-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Centered Apple-Style Minimalist Headline */}
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-semibold text-[#F5821F]">
            Freshly Squeezed Orange Juice · GMR Airport
          </p>
          <h1 className="mt-3 text-[clamp(2.75rem,6.5vw,5rem)] font-semibold leading-[1.03] tracking-tight text-[#111814]">
            Pure orange.
            <br />
            Nothing else.
          </h1>
          <p className="mt-4 text-lg font-medium text-[#66706A] sm:text-xl">
            Whole fruit to sealed cup in 45 seconds.
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-4 sm:gap-6">
            <a
              href="#process"
              className="inline-flex min-h-[46px] items-center justify-center rounded-full bg-[#F5821F] px-7 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#D9660A] whitespace-nowrap shrink-0"
            >
              See the Process
            </a>
            <a
              href="#menu"
              className="inline-flex min-h-[44px] items-center gap-1 text-sm font-semibold text-[#111814] transition-colors duration-150 hover:text-[#F5821F] whitespace-nowrap shrink-0"
            >
              <span>Explore Pours</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Visual-First Dual Hero Showcase: Real Droplet Kiosk + Fresh Pour */}
        <div className="mt-12 grid grid-cols-1 gap-5 sm:mt-16 md:grid-cols-12 md:gap-6">
          <div className="md:col-span-5">
            <ParallaxImageFrame
              src={HERO_IMAGE.src}
              alt={HERO_IMAGE.alt}
              fallbackTitle="Citraaha: Droplet Kiosk"
              priority
              intensity={22}
              className="aspect-[3/4] w-full rounded-3xl bg-[#F5F5F7] md:h-[520px] md:aspect-auto"
              imgClassName="object-center"
            />
          </div>
          <div className="md:col-span-7">
            <ParallaxImageFrame
              src={HERO_POUR_IMAGE.src}
              alt={HERO_POUR_IMAGE.alt}
              fallbackTitle="100% Pure Orange Juice"
              priority
              intensity={28}
              className="aspect-[4/3] w-full rounded-3xl bg-[#F5F5F7] md:h-[520px] md:aspect-auto"
              imgClassName="object-center"
            />
          </div>
        </div>

        {/* Ultra-Clean 4-Number Proof Bar */}
        <div className="mt-12 grid grid-cols-2 gap-6 border-y border-[#E7E9E6] py-8 sm:grid-cols-4">
          {HERO_METRICS.map((item) => (
            <div key={item.label} className="text-center">
              <p className="font-[var(--font-display)] text-3xl font-semibold tracking-tight text-[#111814] tabular-nums sm:text-4xl">
                {item.value}
              </p>
              <p className="mt-1 text-xs font-medium text-[#66706A] sm:text-sm">
                {item.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
