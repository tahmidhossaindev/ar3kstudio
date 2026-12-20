import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import CoverCropImage from './CoverCropImage';

// Dial ruler geometry: ticks scroll in lockstep with the 3D carousel wheel
const TICK_INDICES = [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6];
const TICK_SPACING = 11;
const TICKS_PER_CARD = 3;

function wrapSignedOffset(diff, total) {
  let d = ((diff % total) + total) % total;
  if (d > total / 2) d -= total;
  return d;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

export default function Carousel3D({ projects, replayKey }) {
  const navigate = useNavigate();
  const total = projects.length;

  const targetIndexRef = useRef(0);
  const currentIndexRef = useRef(0);
  const touchStartYRef = useRef(null);
  const didDragRef = useRef(false);
  const hoveringCardRef = useRef(false);
  const introStartRef = useRef(performance.now());

  // Smooth per-card Spotify-style mouse tilt & light sheen state
  const tiltRef = useRef({
    slug: null,
    targetX: 0,
    targetY: 0,
    currentX: 0,
    currentY: 0,
    strength: 0,
  });

  const [renderState, setRenderState] = useState({
    index: 0,
    intro: 0,
    tiltSlug: null,
    tiltX: 0,
    tiltY: 0,
    tiltStrength: 0,
  });
  const [viewport, setViewport] = useState(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1440,
    h: typeof window !== 'undefined' ? window.innerHeight : 900,
  }));

  useEffect(() => {
    const onResize = () =>
      setViewport({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Replay the true Ferris-wheel circle zoom-in animation on every landing on Home
  useEffect(() => {
    introStartRef.current = performance.now();
    setRenderState((prev) => ({ ...prev, intro: 0 }));
  }, [replayKey]);

  // Continuous 60fps loop: circle zoom + idle drift + scroll spring + hover parallax
  useEffect(() => {
    let rafId;
    let lastTime = performance.now();
    const INTRO_DURATION = 1850;

    const animate = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const rawIntro = clamp((now - introStartRef.current) / INTRO_DURATION, 0, 1);
      // Ease-in-out cubic so the centered circle is clearly visible before gliding into the carousel
      const easedIntro =
        rawIntro < 0.5
          ? 4 * rawIntro * rawIntro * rawIntro
          : 1 - Math.pow(-2 * rawIntro + 2, 3) / 2;

      if (rawIntro >= 0.9 && !hoveringCardRef.current) {
        targetIndexRef.current += dt * 0.16;
      }

      const diff = targetIndexRef.current - currentIndexRef.current;
      currentIndexRef.current += diff * 0.12;

      const tilt = tiltRef.current;
      const targetStrength = hoveringCardRef.current ? 1 : 0;
      tilt.currentX += (tilt.targetX - tilt.currentX) * 0.14;
      tilt.currentY += (tilt.targetY - tilt.currentY) * 0.14;
      tilt.strength += (targetStrength - tilt.strength) * 0.14;
      if (!hoveringCardRef.current && tilt.strength < 0.01) {
        tilt.slug = null;
      }

      setRenderState({
        index: currentIndexRef.current,
        intro: easedIntro,
        tiltSlug: tilt.slug,
        tiltX: tilt.currentX,
        tiltY: tilt.currentY,
        tiltStrength: tilt.strength,
      });

      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafId);
  }, []);

  useEffect(() => {
    const onWheel = (e) => {
      e.preventDefault();
      targetIndexRef.current += e.deltaY * 0.0024;
    };

    const onKeyDown = (e) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
        targetIndexRef.current += 1;
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        targetIndexRef.current -= 1;
      }
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const handleTouchStart = (e) => {
    touchStartYRef.current = e.touches[0].clientY;
    didDragRef.current = false;
  };

  const handleTouchMove = (e) => {
    if (touchStartYRef.current == null) return;
    const y = e.touches[0].clientY;
    const delta = touchStartYRef.current - y;
    if (Math.abs(delta) > 4) didDragRef.current = true;
    targetIndexRef.current += delta * 0.0065;
    touchStartYRef.current = y;
  };

  const handleCardPointerMove = (e, slug) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = clamp(((e.clientX - rect.left) / rect.width - 0.5) * 2, -1, 1);
    const ny = clamp(((e.clientY - rect.top) / rect.height - 0.5) * 2, -1, 1);
    hoveringCardRef.current = true;
    tiltRef.current.slug = slug;
    tiltRef.current.targetX = nx;
    tiltRef.current.targetY = ny;
  };

  const handleCardPointerLeave = () => {
    hoveringCardRef.current = false;
    tiltRef.current.targetX = 0;
    tiltRef.current.targetY = 0;
  };

  const { index: renderIndex, intro, tiltSlug, tiltX, tiltY, tiltStrength } = renderState;
  const activeNearest = ((Math.round(renderIndex) % total) + total) % total;
  const activeProject = projects[activeNearest];

  const isMobile = viewport.w < 768;
  const isTablet = viewport.w >= 768 && viewport.w < 1200;

  // Card dimensions matching the reference proportions (scaled safely on narrower viewports)
  const cardWidth = isMobile
    ? Math.min(210, Math.round(viewport.w * 0.48))
    : isTablet
      ? Math.min(340, Math.round(viewport.w * 0.4))
      : Math.min(445, Math.round(viewport.w * 0.34));
  const cardHeight = Math.round(cardWidth * 0.66);

  // 16-slot slanted 3D Ferris-wheel geometry:
  // Zoomed out (intro=0): large 16-card circle dead-center in the viewport.
  // Zoomed in (intro=1): 960px radius drum (22.5deg per slot -> 367px vertical spacing -> ~77px gap).
  const startRadiusX = isMobile ? 145 : isTablet ? 240 : 335;
  const startRadiusY = isMobile ? 145 : isTablet ? 235 : 315;
  const startRadiusZ = isMobile ? 95 : isTablet ? 150 : 200;

  const endRadius = isMobile ? 540 : isTablet ? 800 : 960;
  const wheelRadiusX = lerp(startRadiusX, endRadius, intro);
  const wheelRadiusY = lerp(startRadiusY, endRadius, intro);
  const wheelRadiusZ = lerp(startRadiusZ, 260, intro);

  // Guarantee the active card's left edge never overlaps the left tick ruler + category label
  const minCardLeft = isMobile ? 175 : isTablet ? 250 : 290;
  const desiredOffset = isMobile ? 70 : viewport.w * 0.115;
  const targetColumnOffsetX = Math.max(
    desiredOffset,
    minCardLeft + cardWidth / 2 - viewport.w / 2
  );
  const activeCardCenterX = lerp(startRadiusX, targetColumnOffsetX, intro);
  const wheelCenterX = activeCardCenterX - wheelRadiusX;

  const uiOpacity = Math.max(0, Math.min(1, (intro - 0.55) / 0.45));

  return (
    <div
      className="relative w-full h-full select-none touch-none"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
    >
      {/* Enlarged Left-edge graduated tick ruler + active category label */}
      <div
        className="absolute left-0 top-1/2 -translate-y-1/2 z-20 flex items-center gap-4 md:gap-6 pointer-events-none"
        style={{
          opacity: uiOpacity,
          transform: `translate3d(${(1 - uiOpacity) * -14}px, -50%, 0)`,
        }}
      >
        <div className="relative w-[56px] h-[122px] overflow-hidden" aria-hidden="true">
          {TICK_INDICES.map((tick) => {
            const frac = ((renderIndex * TICKS_PER_CARD) % 1 + 1) % 1;
            const pos = tick - frac;
            const dist = Math.abs(pos);
            if (dist > 5.4) return null;
            const width = 10 + 46 * Math.exp(-dist * dist * 0.14);
            const opacity = Math.max(0, 1 - Math.pow(dist / 5.4, 2.2)) * 0.85;
            return (
              <span
                key={tick}
                className="absolute left-0 top-1/2 block h-[2px] bg-[#A9927A] will-change-transform"
                style={{
                  width: `${width.toFixed(1)}px`,
                  opacity: opacity.toFixed(3),
                  transform: `translate3d(0, ${(pos * TICK_SPACING - 1).toFixed(2)}px, 0)`,
                }}
              />
            );
          })}
          {/* Fixed gold center needle aligned with the active category label */}
          <span
            className="absolute left-0 top-1/2 z-10 block h-[2px] w-[56px] -translate-y-1/2 bg-[#FFBC48]"
            style={{ boxShadow: '0 0 8px rgba(255, 188, 72, 0.45)' }}
          />
        </div>

        <button
          type="button"
          onClick={() => navigate(`/work/${activeProject.categorySlug}`)}
          className="pointer-events-auto nav-bouncy text-left text-xl md:text-2xl lg:text-[28px] font-semibold tracking-[-0.02em] text-[#FFFFFF] hover:text-[#FFBC48]"
        >
          {activeProject.category}
        </button>
      </div>

      {/* Centered Viewport Anchor for the Slanted 3D Wheel */}
      <div
        className="absolute inset-0 flex items-center justify-center pointer-events-none"
        style={{ perspective: '820px' }}
      >
        <div className="relative" style={{ width: cardWidth, height: cardHeight }}>
          {projects.map((project, idx) => {
            const d = wrapSignedOffset(idx - renderIndex, total);
            const theta = (d / total) * Math.PI * 2;

            // Slanted 3D circular coordinates:
            // Right arc (theta ~ 0) sits closer in Z (bigger + flared perspective),
            // Left arc (theta ~ pi) sits further back in Z (smaller), tilted slightly along Y/Z.
            const x = wheelCenterX + Math.cos(theta) * wheelRadiusX;
            const y =
              Math.sin(theta) * wheelRadiusY -
              Math.cos(theta) * lerp(28, 0, intro);
            const z =
              (Math.cos(theta) - 1) * wheelRadiusZ + lerp(-90, 0, intro);

            const baseScale = lerp(0.36, 1, intro);
            // Pronounced reference slant: right edge closer (-18deg rotateY), subtle top/bottom roll & Z slant
            const baseRotY = lerp(-15, -18, intro);
            const baseRotX = lerp(4, (-theta * 180) / Math.PI * 0.25 + 3, intro);
            const baseRotZ = lerp(-2.2, -1.8 + Math.sin(theta) * 2.2, intro);

            // Keep all 16 cards visible around the centered ring during zoom-in; fade rear arc once settled
            const rearArcFade =
              Math.abs(d) > 2.3
                ? 0
                : Math.max(0, 1 - Math.pow(Math.abs(d) / 2.3, 3));
            const opacity = lerp(1, rearArcFade, Math.pow(intro, 2.2));

            if (opacity <= 0.01) return null;

            // On hover: straighten out the carousel base slant and apply Spotify-style +-14deg mouse tilt
            const isHovered = tiltSlug === project.slug && intro > 0.92;
            const hoverWeight = isHovered ? tiltStrength : 0;
            const parallaxRotY = hoverWeight * tiltX * 14;
            const parallaxRotX = hoverWeight * -tiltY * 14;
            const effectiveRotY = lerp(baseRotY, 0, hoverWeight) + parallaxRotY;
            const effectiveRotX = lerp(baseRotX, 0, hoverWeight) + parallaxRotX;
            const effectiveRotZ = lerp(baseRotZ, 0, hoverWeight);
            const parallaxScale = 1 + hoverWeight * 0.045;
            const parallaxZ = hoverWeight * 36;

            const zIndex = Math.round(100 - Math.abs(d) * 10 + hoverWeight * 40);
            const glareX = 50 + tiltX * 42;
            const glareY = 50 + tiltY * 42;

            return (
              <div
                key={project.slug}
                role="button"
                tabIndex={0}
                onMouseMove={(e) => handleCardPointerMove(e, project.slug)}
                onMouseLeave={handleCardPointerLeave}
                onClick={() => {
                  if (didDragRef.current) return;
                  if (Math.abs(d) < 0.45) {
                    navigate(`/work/${project.categorySlug}`);
                  } else {
                    targetIndexRef.current += d;
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    navigate(`/work/${project.categorySlug}`);
                  }
                }}
                aria-label={`Open ${project.category} category`}
                className="absolute inset-0 pointer-events-auto overflow-hidden border border-[#4A3828]/80 shadow-[0_24px_48px_rgba(0,0,0,0.38)]"
                style={{
                  zIndex,
                  opacity,
                  transform: `translate3d(${x}px, ${y}px, ${z + parallaxZ}px) rotateY(${effectiveRotY}deg) rotateX(${effectiveRotX}deg) rotateZ(${effectiveRotZ}deg) scale(${baseScale * parallaxScale})`,
                  transformStyle: 'preserve-3d',
                  willChange: 'transform, opacity',
                }}
              >
                {/* Inner counter-parallax on image layer */}
                <div
                  className="w-full h-full"
                  style={{
                    transform: isHovered
                      ? `translate3d(${-tiltX * hoverWeight * 7}px, ${-tiltY * hoverWeight * 7}px, 0) scale(${1 + hoverWeight * 0.05})`
                      : 'translate3d(0, 0, 0) scale(1)',
                    willChange: 'transform',
                  }}
                >
                  <CoverCropImage
                    src={project.cover.src}
                    alt={project.cover.alt}
                    crop={project.cover.crop}
                    containerAspect={cardWidth / cardHeight}
                    initialRatio={project.cover.ratio}
                    fallbackObjectPosition={project.cover.objectPosition}
                  />
                </div>

                {/* Specular light sheen tracking pointer */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    opacity: hoverWeight,
                    background: `radial-gradient(circle at ${glareX}% ${glareY}%, rgba(255, 255, 255, 0.24) 0%, rgba(255, 188, 72, 0.08) 32%, transparent 65%)`,
                  }}
                />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
