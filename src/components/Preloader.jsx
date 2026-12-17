import { useEffect, useState } from 'react';
import { PROJECTS } from '../data/portfolio';

const ORBIT_POSITIONS = [
  'top-[16%] left-[18%] w-24 h-16 md:w-32 md:h-24',
  'top-[14%] right-[20%] w-20 h-24 md:w-28 md:h-36',
  'bottom-[20%] left-[14%] w-24 h-28 md:w-32 md:h-40',
  'bottom-[16%] right-[16%] w-28 h-20 md:w-36 md:h-24',
  'top-[48%] right-[10%] w-20 h-20 md:w-24 md:h-24 hidden sm:block',
];

export default function Preloader({ onComplete }) {
  const [progress, setProgress] = useState(0);
  const [fading, setFading] = useState(false);

  const previewProjects = PROJECTS.slice(0, 5);
  const activeName =
    previewProjects[Math.min(Math.floor(progress / 20), previewProjects.length - 1)]
      ?.category || 'AR3K Studio';

  useEffect(() => {
    let rafId;
    const duration = 1250;
    const start = performance.now();

    const tick = (now) => {
      const elapsed = now - start;
      const ratio = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - ratio, 3);
      const nextVal = Math.round(eased * 100);
      setProgress(nextVal);

      if (ratio < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setTimeout(() => {
          setFading(true);
          setTimeout(() => {
            onComplete?.();
          }, 360);
        }, 160);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [onComplete]);

  return (
    <div
      className={`fixed inset-0 z-50 bg-[#2D2115] flex items-center justify-center transition-opacity duration-350 ${
        fading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {previewProjects.map((project, index) => (
        <div
          key={project.slug}
          className={`absolute overflow-hidden bg-[#231910] border border-[#4A3828] transition-transform duration-500 ${ORBIT_POSITIONS[index]}`}
          style={{
            transform: `scale(${0.92 + (progress / 100) * 0.08})`,
            opacity: progress > index * 14 ? 1 : 0.15,
          }}
        >
          <img
            src={project.cover.src}
            alt={project.cover.alt}
            draggable={false}
            className="w-full h-full object-cover"
          />
        </div>
      ))}

      <div className="relative z-10 text-center select-none">
        <div className="text-4xl md:text-5xl font-medium tabular-nums tracking-[-0.04em] text-[#FFBC48]">
          {String(progress).padStart(3, '0')}
        </div>
        <div className="mt-2 text-xs text-[#8E755D] tracking-[0.08em] uppercase">
          {activeName}
        </div>
      </div>
    </div>
  );
}
