import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useAuthUser } from '../lib/useAuthUser';

interface HeaderProps {
  onBookTour: () => void;
  onOpenBookings: () => void;
}

const NAV_LINKS = [
  { label: 'Schedule', href: '#schedule' },
  { label: 'Membership', href: '#membership' },
  { label: 'Visit', href: '#visit' },
];

export function Header({ onBookTour, onOpenBookings }: HeaderProps) {
  const { user } = useAuthUser();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const bookingsLabel = user ? 'My Bookings' : 'Customer Login';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 border-b transition-colors duration-200 ${
        scrolled || menuOpen
          ? 'bg-[#0000FF]/95 backdrop-blur-md border-white/25 text-white shadow-sm'
          : 'bg-[#0000FF] border-white/15 text-white'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-8 px-5 sm:px-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#top"
          className="font-classic text-xl sm:text-2xl font-semibold tracking-[0.14em] uppercase border-y border-white/45 py-0.5 whitespace-nowrap shrink-0 text-white transition-opacity duration-150 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
        >
          North Point
        </a>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="whitespace-nowrap shrink-0 py-1 border-b border-transparent text-white/90 hover:text-white hover:border-white transition-colors duration-150"
            >
              {link.label}
            </a>
          ))}
          <button
            type="button"
            onClick={onOpenBookings}
            className="whitespace-nowrap shrink-0 py-1 border-b border-transparent text-white/90 hover:text-white hover:border-white transition-colors duration-150 cursor-pointer"
          >
            {bookingsLabel}
          </button>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onBookTour}
            className="hidden sm:inline-flex items-center justify-center rounded-sm bg-white px-4 py-2 text-xs font-semibold tracking-wide text-[#0000FF] transition-colors duration-150 hover:bg-white/90 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            Book a Tour
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            className="md:hidden inline-flex h-11 w-11 items-center justify-center rounded-sm text-white hover:bg-white/15 transition-colors cursor-pointer"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {menuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-white/20 bg-[#0000FF] px-5 py-5 text-white"
        >
          <div className="flex flex-col divide-y divide-white/20">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="py-3 text-base font-medium text-white hover:opacity-80 transition-opacity"
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onOpenBookings();
              }}
              className="py-3 text-left text-base font-medium text-white hover:opacity-80 transition-opacity cursor-pointer"
            >
              {bookingsLabel}
            </button>
          </div>
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              onBookTour();
            }}
            className="mt-4 w-full rounded-sm bg-white px-4 py-3 text-sm font-semibold text-[#0000FF] hover:bg-white/90 transition-colors cursor-pointer"
          >
            Book a Tour
          </button>
        </nav>
      )}
    </header>
  );
}
