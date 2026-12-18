import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Carousel3D from '../components/Carousel3D';
import SocialIcons from '../components/SocialIcons';
import { PROJECTS, STUDIO_INFO, shuffleCarouselProjects } from '../data/portfolio';

export default function HomePage() {
  const location = useLocation();
  const [uiReady, setUiReady] = useState(false);

  const replayKey = `${location.key}-${location.state?.replayCircle || ''}`;
  const featuredProjects = useMemo(
    () => shuffleCarouselProjects(PROJECTS.filter((p) => p.featured)),
    [replayKey]
  );

  useEffect(() => {
    setUiReady(false);
    const timer = setTimeout(() => setUiReady(true), 850);
    return () => clearTimeout(timer);
  }, [replayKey]);

  return (
    <main className="relative w-full h-screen overflow-hidden bg-transparent text-[#FFFFFF]">
      {/* Center 3D Ferris-Wheel Carousel with Circle-to-Carousel Zoom Entrance */}
      <Carousel3D projects={featuredProjects} replayKey={replayKey} />

      {/* Mobile Left Vertical Social Icons below the category ruler */}
      <div
        className={`md:hidden fixed left-7 top-[61%] z-20 transition-opacity duration-700 ${
          uiReady ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        <SocialIcons
          size={21}
          className="flex flex-col items-center gap-5"
          itemClassName="nav-bouncy text-white hover:text-[#FFBC48] p-1"
        />
      </div>

      {/* Fixed Bottom Editorial Bar */}
      <div
        className={`absolute bottom-4 left-5 md:left-8 right-5 md:right-8 z-20 flex items-center justify-between text-[12px] tracking-[-0.01em] text-[#C8B49E] pointer-events-none transition-opacity duration-700 ${
          uiReady ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div className="hidden md:block">[ Scroll ]</div>
        <div className="hidden md:block">{STUDIO_INFO.tagline}</div>
        <div className="md:hidden font-medium text-white">
          Designed By{' '}
          <Link
            to={STUDIO_INFO.creditUrl}
            target="_blank"
            rel="noreferrer"
            className="pointer-events-auto nav-bouncy text-[#FFBC48]"
          >
            {STUDIO_INFO.credit}
          </Link>
        </div>
        <div>
          <span className="hidden md:inline">
            Designed By{' '}
            <Link
              to={STUDIO_INFO.creditUrl}
              target="_blank"
              rel="noreferrer"
              className="pointer-events-auto nav-bouncy text-[#DFCEBC] hover:text-[#FFBC48]"
            >
              {STUDIO_INFO.credit}
            </Link>{' '}
          </span>
          © 2026
        </div>
      </div>
    </main>
  );
}
