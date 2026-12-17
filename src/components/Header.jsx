import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { STUDIO_INFO } from '../data/portfolio';
import SocialIcons from './SocialIcons';

const NAV_LINKS = [
  { label: 'HOME', to: '/' },
  { label: 'WORK', to: '/work' },
  { label: 'CONTACT', to: '/contact' },
];

export default function Header() {
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  const isHome = pathname === '/';

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-40 px-5 md:px-8 py-4 flex items-center justify-between text-[13px] md:text-[14px] leading-[1.3] tracking-[-0.01em] text-[#F5ECE2] ${
          isHome ? 'bg-transparent' : 'bg-[#1D150D]/80 backdrop-blur-sm'
        }`}
      >
        {/* Zone 1: Brand Logo + Location */}
        <div className="flex items-center gap-8 lg:gap-12">
          <Link
            to="/"
            state={{ replayCircle: Date.now() }}
            className="block group"
          >
            <div className="text-lg sm:text-xl md:text-[22px] font-bold tracking-[-0.04em] leading-none nav-bouncy text-[#FFFFFF] group-hover:text-[#FFBC48]">
              {STUDIO_INFO.name}
            </div>
          </Link>

          {/* Zone 2: Location (desktop) */}
          <div className="hidden lg:block text-[13px] font-medium tracking-[-0.01em] text-[#C8B49E]">
            {STUDIO_INFO.location}
          </div>
        </div>

        {/* Zone 3: Rounded Glass Pill Nav (tablet/desktop) */}
        <nav
          className="hidden md:flex items-center gap-1 p-1.5 rounded-full bg-[#22180F]/65 backdrop-blur-md border border-[#4A3828]/80 shadow-[0_10px_28px_rgba(0,0,0,0.28)]"
          aria-label="Main navigation"
        >
          {NAV_LINKS.map((item) => {
            const active =
              item.to === '/'
                ? pathname === '/'
                : pathname === item.to ||
                  (item.to === '/work' && pathname.startsWith('/work/'));
            return (
              <Link
                key={item.to}
                to={item.to}
                state={item.to === '/' ? { replayCircle: Date.now() } : undefined}
                className={`px-4 py-1.5 rounded-full text-[12px] uppercase tracking-[0.04em] transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:scale-110 ${
                  active
                    ? 'bg-[#FFBC48] text-[#2D2115] font-bold shadow-xs'
                    : 'font-medium text-[#F5ECE2] hover:text-[#FFBC48] hover:font-bold hover:bg-[#3A2B1D]/60'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Zone 4: Social Logos (tablet/desktop) */}
        <SocialIcons
          size={18}
          className="hidden md:flex items-center gap-4"
          itemClassName="nav-bouncy text-[#F5ECE2] hover:text-[#FFBC48]"
        />

        {/* Mobile Menu Trigger */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          className="md:hidden nav-bouncy text-base sm:text-lg font-semibold tracking-[-0.01em] text-[#FFFFFF] px-2 py-1"
          aria-expanded={menuOpen}
          aria-label="Toggle navigation menu"
        >
          {menuOpen ? 'Close' : 'Menu'}
        </button>
      </header>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div className="fixed inset-0 z-30 bg-[#1D150D] text-[#FFFFFF] pt-24 px-5 pb-8 flex flex-col justify-between md:hidden">
          <nav className="flex flex-col gap-5" aria-label="Mobile navigation">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                state={item.to === '/' ? { replayCircle: Date.now() } : undefined}
                className="text-3xl font-medium tracking-[-0.03em] border-b border-[#4A3828] pb-3 transition-all duration-300 hover:font-bold hover:text-[#FFBC48] hover:translate-x-2"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center justify-between text-xs text-[#C8B49E]">
            <span>{STUDIO_INFO.location}</span>
            <SocialIcons
              size={18}
              className="flex items-center gap-5"
              itemClassName="nav-bouncy text-[#FFFFFF] hover:text-[#FFBC48]"
            />
          </div>
        </div>
      )}
    </>
  );
}
