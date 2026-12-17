import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { BRAND_LOGO } from '../data/citraahaData';

const NAV_LINKS = [
  { href: '#process', label: 'Process' },
  { href: '#menu', label: 'Pours' },
  { href: '#gmr-hygiene', label: 'Kiosk' },
  { href: '#contact', label: 'Contact' },
];

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  return (
    <header
      className={`sticky top-0 z-40 h-14 w-full transition-colors duration-200 ${
        scrolled
          ? 'border-b border-[#E7E9E6] bg-white/95'
          : 'border-b border-transparent bg-white/90'
      }`}
    >
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Official Citraaha: Logo */}
        <a
          href="#top"
          aria-label="Citraaha: Home"
          className="inline-flex items-center whitespace-nowrap shrink-0"
        >
          <img
            src={BRAND_LOGO.src}
            alt={BRAND_LOGO.alt}
            referrerPolicy="no-referrer"
            className="h-8 w-auto object-contain sm:h-9"
          />
        </a>

        {/* Zone 2: 4 Single-Word Nav Links */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-[#66706A] transition-colors duration-150 hover:text-[#111814] whitespace-nowrap shrink-0"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 Primary Action + Mobile Menu Toggle */}
        <div className="flex items-center gap-2 shrink-0">
          <a
            href="#menu"
            className="hidden sm:inline-flex items-center justify-center rounded-full bg-[#111814] px-4 py-1.5 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[#F5821F] whitespace-nowrap shrink-0"
          >
            Explore Pours
          </a>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full text-[#111814] transition-colors hover:bg-[#F5F5F7] md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-b border-[#E7E9E6] bg-white px-4 pb-5 pt-2 shadow-sm md:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[44px] items-center rounded-xl px-3 text-base font-medium text-[#111814] hover:bg-[#F5F5F7]"
              >
                {link.label}
              </a>
            ))}
            <div className="mt-2 pt-2">
              <a
                href="#menu"
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[44px] w-full items-center justify-center rounded-full bg-[#111814] px-4 py-2.5 text-sm font-semibold text-white"
              >
                Explore Pours
              </a>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
