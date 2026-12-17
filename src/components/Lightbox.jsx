import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Heart,
  Pause,
  Play,
  Share2,
} from 'lucide-react';

/**
 * Full-screen zoom lightbox in the warm espresso palette,
 * with view-only protections (no download button or context-menu save).
 */
export default function Lightbox({
  items,
  activeIndex,
  onClose,
  onChangeIndex,
  favorites,
  onToggleFavorite,
  onShare,
}) {
  const [slideshowPlaying, setSlideshowPlaying] = useState(false);

  const item = items[activeIndex];
  const isFav = Boolean(favorites?.[item?.id]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') {
        onChangeIndex((activeIndex + 1) % items.length);
      }
      if (e.key === 'ArrowLeft') {
        onChangeIndex((activeIndex - 1 + items.length) % items.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, items.length, onChangeIndex, onClose]);

  useEffect(() => {
    if (!slideshowPlaying) return;
    const timer = setInterval(() => {
      onChangeIndex((prev) => (prev + 1) % items.length);
    }, 3000);
    return () => clearInterval(timer);
  }, [slideshowPlaying, items.length, onChangeIndex]);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  if (!item) return null;

  const isVideo =
    item.type === 'video' || /\.(mp4|webm|mov)(\?.*)?$/i.test(item.src || '');

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={item.filename || item.alt}
      onContextMenu={(e) => e.preventDefault()}
      className="fixed inset-0 z-50 bg-[#1D150D] text-[#DFCEBC] flex flex-col justify-between animate-[fadeIn_180ms_ease-out]"
    >
      {/* Top Bar */}
      <div className="w-full px-5 md:px-8 py-5 flex items-center justify-between">
        <button
          type="button"
          onClick={onClose}
          aria-label="Back to gallery"
          className="nav-bouncy p-1.5 text-[#DFCEBC] hover:text-[#FFBC48]"
        >
          <ArrowLeft size={18} strokeWidth={1.6} />
        </button>

        <div className="flex items-center gap-5 text-[#8E755D]">
          <button
            type="button"
            onClick={() => onToggleFavorite?.(item.id)}
            aria-label="Favorite photo"
            className="nav-bouncy p-1 hover:text-[#FFBC48]"
          >
            <Heart
              size={17}
              strokeWidth={1.5}
              className={isFav ? 'fill-[#FFBC48] text-[#FFBC48]' : ''}
            />
          </button>

          <button
            type="button"
            onClick={() => onShare?.(item)}
            aria-label="Share photo"
            className="nav-bouncy p-1 hover:text-[#FFBC48]"
          >
            <Share2 size={16} strokeWidth={1.5} />
          </button>

          <button
            type="button"
            onClick={() => setSlideshowPlaying((p) => !p)}
            aria-label={slideshowPlaying ? 'Pause slideshow' : 'Play slideshow'}
            className="nav-bouncy p-1 hover:text-[#FFBC48]"
          >
            {slideshowPlaying ? (
              <Pause size={16} strokeWidth={1.5} />
            ) : (
              <Play size={16} strokeWidth={1.5} />
            )}
          </button>
        </div>
      </div>

      {/* Center Zoomed Media + Prev/Next Controls */}
      <div className="relative flex-1 flex items-center justify-center px-6 md:px-16 overflow-hidden">
        <button
          type="button"
          onClick={() =>
            onChangeIndex((activeIndex - 1 + items.length) % items.length)
          }
          aria-label="Previous image"
          className="hidden sm:flex items-center justify-center absolute left-4 md:left-8 p-2 text-[#8E755D] hover:text-[#FFBC48] transition-colors"
        >
          <ChevronLeft size={22} strokeWidth={1.4} />
        </button>

        <div className="max-w-full max-h-full flex flex-col items-center justify-center">
          {isVideo ? (
            <video
              src={item.src}
              controls
              autoPlay
              loop
              playsInline
              controlsList="nodownload"
              disablePictureInPicture
              onContextMenu={(e) => e.preventDefault()}
              className="max-h-[76vh] max-w-[88vw] object-contain bg-[#231910]"
            />
          ) : (
            <img
              src={item.src}
              alt={item.alt}
              draggable={false}
              onContextMenu={(e) => e.preventDefault()}
              className="max-h-[76vh] max-w-[88vw] object-contain select-none transition-transform duration-300"
            />
          )}
        </div>

        <button
          type="button"
          onClick={() => onChangeIndex((activeIndex + 1) % items.length)}
          aria-label="Next image"
          className="hidden sm:flex items-center justify-center absolute right-4 md:right-8 p-2 text-[#8E755D] hover:text-[#FFBC48] transition-colors"
        >
          <ChevronRight size={22} strokeWidth={1.4} />
        </button>
      </div>

      {/* Bottom Filename Caption */}
      <div className="w-full py-5 text-center text-[11px] tracking-[0.04em] text-[#8E755D]">
        {item.filename}
      </div>
    </div>
  );
}
