import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft, Heart, Pause, Play, Share2 } from 'lucide-react';

/**
 * Full-screen Lightbox rendered via portal at document.body (z-[100])
 * so it always sits cleanly above the fixed Header on mobile and desktop.
 * Supports touch/mouse horizontal swipe + tappable pagination dots.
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
  const [dragOffsetX, setDragOffsetX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [slideDir, setSlideDir] = useState(0); // -1 prev, +1 next

  const startXRef = useRef(null);
  const startYRef = useRef(null);
  const horizontalLockRef = useRef(null);

  const item = items[activeIndex];
  const isFav = Boolean(favorites?.[item?.id]);

  const goNext = () => {
    setSlideDir(1);
    onChangeIndex((activeIndex + 1) % items.length);
  };

  const goPrev = () => {
    setSlideDir(-1);
    onChangeIndex((activeIndex - 1 + items.length) % items.length);
  };

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') goNext();
      if (e.key === 'ArrowLeft') goPrev();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeIndex, items.length]);

  useEffect(() => {
    if (!slideshowPlaying) return;
    const timer = setInterval(() => {
      setSlideDir(1);
      onChangeIndex((prev) => (prev + 1) % items.length);
    }, 1500);
    return () => clearInterval(timer);
  }, [slideshowPlaying, items.length, onChangeIndex]);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  const beginSwipe = (clientX, clientY) => {
    startXRef.current = clientX;
    startYRef.current = clientY;
    horizontalLockRef.current = null;
    setIsDragging(true);
  };

  const moveSwipe = (clientX, clientY) => {
    if (startXRef.current == null) return;
    const dx = clientX - startXRef.current;
    const dy = clientY - startYRef.current;

    if (horizontalLockRef.current === null && (Math.abs(dx) > 6 || Math.abs(dy) > 6)) {
      horizontalLockRef.current = Math.abs(dx) >= Math.abs(dy);
    }

    if (horizontalLockRef.current) {
      setDragOffsetX(dx);
    }
  };

  const endSwipe = () => {
    if (startXRef.current == null) return;
    if (dragOffsetX <= -48) {
      goNext();
    } else if (dragOffsetX >= 48) {
      goPrev();
    }
    startXRef.current = null;
    startYRef.current = null;
    horizontalLockRef.current = null;
    setIsDragging(false);
    setDragOffsetX(0);
  };

  if (!item || typeof document === 'undefined') return null;

  const isVideo =
    item.type === 'video' || /\.(mp4|webm|mov)(\?.*)?$/i.test(item.src || '');

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={item.filename || item.alt}
      onContextMenu={(e) => e.preventDefault()}
      className="fixed inset-0 z-[100] bg-[#1D150D] text-[#FFFFFF] flex flex-col justify-between animate-[fadeIn_180ms_ease-out] select-none"
    >
      {/* Top Bar — always above header, prominent Back button for mobile & desktop */}
      <div className="w-full px-4 md:px-8 pt-4 pb-3 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onClose}
          aria-label="Back to gallery"
          className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-xs uppercase tracking-[0.08em] font-medium text-white transition-colors"
        >
          <ArrowLeft size={16} strokeWidth={1.8} />
          <span>Back</span>
        </button>

        <div className="flex items-center gap-2 sm:gap-4 text-white/80">
          <button
            type="button"
            onClick={() => onToggleFavorite?.(item.id)}
            aria-label="Favorite photo"
            className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center hover:text-[#FFBC48] transition-colors"
          >
            <Heart
              size={18}
              strokeWidth={1.6}
              className={isFav ? 'fill-[#FFBC48] text-[#FFBC48]' : ''}
            />
          </button>

          <button
            type="button"
            onClick={() => onShare?.(item)}
            aria-label="Share photo"
            className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center hover:text-[#FFBC48] transition-colors"
          >
            <Share2 size={17} strokeWidth={1.6} />
          </button>

          <button
            type="button"
            onClick={() => setSlideshowPlaying((p) => !p)}
            aria-label={slideshowPlaying ? 'Pause slideshow' : 'Play slideshow'}
            className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center hover:text-[#FFBC48] transition-colors"
          >
            {slideshowPlaying ? (
              <Pause size={17} strokeWidth={1.6} />
            ) : (
              <Play size={17} strokeWidth={1.6} />
            )}
          </button>
        </div>
      </div>

      {/* Swipeable Center Media Stage (Left/Right slide without side arrows) */}
      <div
        className="relative flex-1 flex items-center justify-center px-4 md:px-14 overflow-hidden touch-pan-y"
        onTouchStart={(e) => beginSwipe(e.touches[0].clientX, e.touches[0].clientY)}
        onTouchMove={(e) => moveSwipe(e.touches[0].clientX, e.touches[0].clientY)}
        onTouchEnd={endSwipe}
        onMouseDown={(e) => beginSwipe(e.clientX, e.clientY)}
        onMouseMove={(e) => {
          if (isDragging) moveSwipe(e.clientX, e.clientY);
        }}
        onMouseUp={endSwipe}
        onMouseLeave={() => {
          if (isDragging) endSwipe();
        }}
      >
        <div
          key={item.id}
          className="max-w-full max-h-full flex items-center justify-center"
          style={{
            transform: `translate3d(${dragOffsetX}px, 0, 0)`,
            transition: isDragging
              ? 'none'
              : 'transform 280ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease',
            animation:
              slideDir !== 0
                ? `${slideDir > 0 ? 'slideFromRight' : 'slideFromLeft'} 240ms cubic-bezier(0.22, 1, 0.36, 1)`
                : undefined,
          }}
        >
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
              className="max-h-[68vh] max-w-[92vw] md:max-w-[84vw] object-contain bg-[#150F09]"
            />
          ) : (
            <img
              src={item.src}
              alt={item.alt}
              draggable={false}
              onContextMenu={(e) => e.preventDefault()}
              className="max-h-[68vh] max-w-[92vw] md:max-w-[84vw] object-contain select-none"
            />
          )}
        </div>
      </div>

      {/* Bottom Pagination Dots + Counter + Caption */}
      <div className="w-full px-4 pb-6 pt-3 flex flex-col items-center gap-3">
        <div
          className="flex items-center justify-center gap-2 max-w-[90vw]"
          role="tablist"
          aria-label="Gallery pagination"
        >
          {(() => {
            const maxVisible = 9;
            let start = 0;
            let end = items.length;
            if (items.length > maxVisible) {
              const half = Math.floor(maxVisible / 2);
              start = Math.max(0, Math.min(activeIndex - half, items.length - maxVisible));
              end = start + maxVisible;
            }
            return items.slice(start, end).map((dotItem, offset) => {
              const idx = start + offset;
              const isCurrent = idx === activeIndex;
              return (
                <button
                  key={dotItem.id}
                  type="button"
                  role="tab"
                  aria-selected={isCurrent}
                  aria-label={`View image ${idx + 1} of ${items.length}`}
                  onClick={() => {
                    setSlideDir(idx >= activeIndex ? 1 : -1);
                    onChangeIndex(idx);
                  }}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    isCurrent
                      ? 'w-7 bg-[#FFBC48]'
                      : 'w-2 bg-white/30 hover:bg-white/65'
                  }`}
                />
              );
            });
          })()}
        </div>

        <div className="text-[11px] tracking-[0.08em] text-white/80 tabular-nums">
          {activeIndex + 1} / {items.length}
        </div>
      </div>
    </div>,
    document.body
  );
}
