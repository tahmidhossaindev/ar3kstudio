import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft, Heart, Pause, Play, ZoomIn, ZoomOut } from 'lucide-react';
import ShareMenu from './ShareMenu';

const MIN_ZOOM = 1;
const MAX_ZOOM = 4;
const ZOOM_STEP = 0.75;

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

function getTouchDistance(touches) {
  const dx = touches[0].clientX - touches[1].clientX;
  const dy = touches[0].clientY - touches[1].clientY;
  return Math.hypot(dx, dy);
}

/**
 * Full-screen Lightbox rendered via portal at document.body (z-[100])
 * so it always sits cleanly above the fixed Header on mobile and desktop.
 * Supports swipe pagination (at 1x) + zoom/pan via buttons, scroll wheel,
 * double-click / double-tap, and two-finger pinch-to-zoom.
 */
export default function Lightbox({
  items,
  activeIndex,
  onClose,
  onChangeIndex,
  favorites,
  onToggleFavorite,
  onFeedback,
  shareUrl,
}) {
  const [slideshowPlaying, setSlideshowPlaying] = useState(false);
  const [dragOffsetX, setDragOffsetX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [slideDir, setSlideDir] = useState(0); // -1 prev, +1 next

  // Zoom & pan state (images only)
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);

  const stageRef = useRef(null);
  const imgRef = useRef(null);
  const zoomRef = useRef(1);
  const panRef = useRef({ x: 0, y: 0 });

  const startXRef = useRef(null);
  const startYRef = useRef(null);
  const horizontalLockRef = useRef(null);
  const panStartRef = useRef(null);
  const pinchRef = useRef(null);
  const lastTapRef = useRef(0);
  const activeIndexRef = useRef(activeIndex);
  activeIndexRef.current = activeIndex;

  const item = items[activeIndex];
  const isFav = Boolean(favorites?.[item?.id]);
  const isVideo =
    item?.type === 'video' || /\.(mp4|webm|mov)(\?.*)?$/i.test(item?.src || '');

  zoomRef.current = zoom;
  panRef.current = pan;

  const clampPan = (nextX, nextY, nextZoom) => {
    if (nextZoom <= 1.001) return { x: 0, y: 0 };
    const stage = stageRef.current;
    const img = imgRef.current;
    if (!stage || !img) return { x: 0, y: 0 };

    const baseW = img.offsetWidth || 0;
    const baseH = img.offsetHeight || 0;
    const stageW = stage.clientWidth || window.innerWidth;
    const stageH = stage.clientHeight || window.innerHeight;

    const maxPanX = Math.max(0, (baseW * nextZoom - stageW) / 2);
    const maxPanY = Math.max(0, (baseH * nextZoom - stageH) / 2);

    return {
      x: clamp(nextX, -maxPanX, maxPanX),
      y: clamp(nextY, -maxPanY, maxPanY),
    };
  };

  const applyZoom = (nextZoom, focalClientX, focalClientY) => {
    const clampedZoom = clamp(Number(nextZoom.toFixed(2)), MIN_ZOOM, MAX_ZOOM);
    if (clampedZoom <= 1.001) {
      setZoom(1);
      setPan({ x: 0, y: 0 });
      return;
    }

    if (clampedZoom > 1 && slideshowPlaying) {
      setSlideshowPlaying(false);
    }

    const prevZoom = zoomRef.current;
    const prevPan = panRef.current;
    const stage = stageRef.current;

    if (stage && focalClientX != null && focalClientY != null) {
      const rect = stage.getBoundingClientRect();
      const fx = focalClientX - (rect.left + rect.width / 2);
      const fy = focalClientY - (rect.top + rect.height / 2);
      const ratio = clampedZoom / prevZoom;
      const targetX = fx - (fx - prevPan.x) * ratio;
      const targetY = fy - (fy - prevPan.y) * ratio;
      setZoom(clampedZoom);
      setPan(clampPan(targetX, targetY, clampedZoom));
      return;
    }

    const ratio = clampedZoom / prevZoom;
    setZoom(clampedZoom);
    setPan(clampPan(prevPan.x * ratio, prevPan.y * ratio, clampedZoom));
  };

  const resetZoom = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const goNext = () => {
    resetZoom();
    setSlideDir(1);
    onChangeIndex((activeIndex + 1) % items.length);
  };

  const goPrev = () => {
    resetZoom();
    setSlideDir(-1);
    onChangeIndex((activeIndex - 1 + items.length) % items.length);
  };

  // Reset zoom whenever the active image changes
  useEffect(() => {
    resetZoom();
  }, [activeIndex]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') goNext();
      if (e.key === 'ArrowLeft') goPrev();
      if (!isVideo && (e.key === '+' || e.key === '=')) {
        applyZoom(zoomRef.current + ZOOM_STEP);
      }
      if (!isVideo && e.key === '-') {
        applyZoom(zoomRef.current - ZOOM_STEP);
      }
      if (!isVideo && e.key === '0') {
        resetZoom();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeIndex, items.length, isVideo, slideshowPlaying]);

  // Non-passive wheel zoom over the media stage
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || isVideo) return;

    const onWheel = (e) => {
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.35 : -0.35;
      applyZoom(zoomRef.current + delta, e.clientX, e.clientY);
    };

    stage.addEventListener('wheel', onWheel, { passive: false });
    return () => stage.removeEventListener('wheel', onWheel);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isVideo, slideshowPlaying]);

  useEffect(() => {
    if (!slideshowPlaying) return;
    const timer = setInterval(() => {
      setSlideDir(1);
      onChangeIndex((activeIndexRef.current + 1) % items.length);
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

  const handleTouchStart = (e) => {
    if (!isVideo && e.touches.length === 2) {
      // Begin two-finger pinch zoom
      startXRef.current = null;
      panStartRef.current = null;
      setIsDragging(false);
      setIsPanning(false);
      setDragOffsetX(0);

      pinchRef.current = {
        startDist: getTouchDistance(e.touches),
        startZoom: zoomRef.current,
        startPan: { ...panRef.current },
        midX: (e.touches[0].clientX + e.touches[1].clientX) / 2,
        midY: (e.touches[0].clientY + e.touches[1].clientY) / 2,
      };
      return;
    }

    if (e.touches.length === 1) {
      const touch = e.touches[0];

      // Double-tap zoom on mobile
      if (!isVideo) {
        const now = Date.now();
        if (now - lastTapRef.current < 280) {
          lastTapRef.current = 0;
          if (zoomRef.current > 1.05) {
            resetZoom();
          } else {
            applyZoom(2.25, touch.clientX, touch.clientY);
          }
          return;
        }
        lastTapRef.current = now;
      }

      if (!isVideo && zoomRef.current > 1.01) {
        panStartRef.current = {
          clientX: touch.clientX,
          clientY: touch.clientY,
          panX: panRef.current.x,
          panY: panRef.current.y,
        };
        setIsPanning(true);
      } else {
        startXRef.current = touch.clientX;
        startYRef.current = touch.clientY;
        horizontalLockRef.current = null;
        setIsDragging(true);
      }
    }
  };

  const handleTouchMove = (e) => {
    if (!isVideo && e.touches.length === 2 && pinchRef.current) {
      e.preventDefault();
      const { startDist, startZoom, midX, midY } = pinchRef.current;
      const dist = getTouchDistance(e.touches);
      if (startDist > 0) {
        const nextZoom = clamp(startZoom * (dist / startDist), MIN_ZOOM, MAX_ZOOM);
        applyZoom(nextZoom, midX, midY);
      }
      return;
    }

    if (e.touches.length === 1 && panStartRef.current && zoomRef.current > 1.01) {
      e.preventDefault();
      const touch = e.touches[0];
      const nextX = panStartRef.current.panX + (touch.clientX - panStartRef.current.clientX);
      const nextY = panStartRef.current.panY + (touch.clientY - panStartRef.current.clientY);
      setPan(clampPan(nextX, nextY, zoomRef.current));
      return;
    }

    if (startXRef.current == null || e.touches.length !== 1) return;
    const dx = e.touches[0].clientX - startXRef.current;
    const dy = e.touches[0].clientY - startYRef.current;
    if (horizontalLockRef.current === null && (Math.abs(dx) > 6 || Math.abs(dy) > 6)) {
      horizontalLockRef.current = Math.abs(dx) >= Math.abs(dy);
    }
    if (horizontalLockRef.current) {
      setDragOffsetX(dx);
    }
  };

  const handleTouchEnd = (e) => {
    if (pinchRef.current && e.touches.length < 2) {
      pinchRef.current = null;
    }
    if (panStartRef.current && e.touches.length === 0) {
      panStartRef.current = null;
      setIsPanning(false);
    }
    if (startXRef.current != null && e.touches.length === 0) {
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
    }
  };

  const handleMouseDown = (e) => {
    if (!isVideo && zoomRef.current > 1.01) {
      panStartRef.current = {
        clientX: e.clientX,
        clientY: e.clientY,
        panX: panRef.current.x,
        panY: panRef.current.y,
      };
      setIsPanning(true);
    } else {
      startXRef.current = e.clientX;
      startYRef.current = e.clientY;
      horizontalLockRef.current = null;
      setIsDragging(true);
    }
  };

  const handleMouseMove = (e) => {
    if (panStartRef.current && zoomRef.current > 1.01) {
      const nextX = panStartRef.current.panX + (e.clientX - panStartRef.current.clientX);
      const nextY = panStartRef.current.panY + (e.clientY - panStartRef.current.clientY);
      setPan(clampPan(nextX, nextY, zoomRef.current));
      return;
    }

    if (isDragging && startXRef.current != null) {
      const dx = e.clientX - startXRef.current;
      const dy = e.clientY - startYRef.current;
      if (horizontalLockRef.current === null && (Math.abs(dx) > 6 || Math.abs(dy) > 6)) {
        horizontalLockRef.current = Math.abs(dx) >= Math.abs(dy);
      }
      if (horizontalLockRef.current) {
        setDragOffsetX(dx);
      }
    }
  };

  const handleMouseUpOrLeave = () => {
    if (panStartRef.current) {
      panStartRef.current = null;
      setIsPanning(false);
    }
    if (startXRef.current != null) {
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
    }
  };

  const handleDoubleClick = (e) => {
    if (isVideo) return;
    if (zoomRef.current > 1.05) {
      resetZoom();
    } else {
      applyZoom(2.25, e.clientX, e.clientY);
    }
  };

  if (!item || typeof document === 'undefined') return null;

  const isZoomed = zoom > 1.01;
  const transformValue = isZoomed
    ? `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`
    : `translate3d(${dragOffsetX}px, 0, 0)`;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={item.filename || item.alt}
      onContextMenu={(e) => e.preventDefault()}
      className="fixed inset-0 z-[100] bg-[#1D150D] text-[#FFFFFF] flex flex-col justify-between animate-[fadeIn_180ms_ease-out] select-none"
    >
      {/* Top Bar — Back button, Zoom controls (images), Favorite / Share / Play */}
      <div className="relative z-10 w-full px-3 sm:px-4 md:px-8 pt-4 pb-3 flex items-center justify-between gap-2 sm:gap-4">
        <button
          type="button"
          onClick={onClose}
          aria-label="Back to gallery"
          className="inline-flex items-center gap-1.5 sm:gap-2 min-h-[38px] px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-[11px] sm:text-xs uppercase tracking-[0.08em] font-medium text-white transition-colors shrink-0"
        >
          <ArrowLeft size={15} strokeWidth={1.8} />
          <span>Back</span>
        </button>

        <div className="flex items-center gap-0.5 sm:gap-2 text-white/85">
          {!isVideo && (
            <div className="flex items-center rounded-full bg-white/10 border border-white/15 px-0.5 sm:px-1 mr-0.5 sm:mr-1">
              <button
                type="button"
                onClick={() => applyZoom(zoom - ZOOM_STEP)}
                disabled={zoom <= MIN_ZOOM}
                aria-label="Zoom out"
                className="min-w-[30px] sm:min-w-[34px] min-h-[34px] inline-flex items-center justify-center rounded-full hover:text-[#FFBC48] disabled:opacity-35 transition-colors"
              >
                <ZoomOut size={15} strokeWidth={1.6} />
              </button>

              <button
                type="button"
                onClick={resetZoom}
                disabled={!isZoomed}
                aria-label="Reset zoom"
                className="min-w-[36px] sm:min-w-[42px] text-[10px] sm:text-[11px] tabular-nums font-medium text-white/90 hover:text-[#FFBC48] disabled:text-white/60 transition-colors"
              >
                {Math.round(zoom * 100)}%
              </button>

              <button
                type="button"
                onClick={() => applyZoom(zoom + ZOOM_STEP)}
                disabled={zoom >= MAX_ZOOM}
                aria-label="Zoom in"
                className="min-w-[30px] sm:min-w-[34px] min-h-[34px] inline-flex items-center justify-center rounded-full hover:text-[#FFBC48] disabled:opacity-35 transition-colors"
              >
                <ZoomIn size={15} strokeWidth={1.6} />
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => onToggleFavorite?.(item.id)}
            aria-label="Favorite photo"
            className="min-w-[34px] sm:min-w-[38px] min-h-[38px] inline-flex items-center justify-center hover:text-[#FFBC48] transition-colors"
          >
            <Heart
              size={17}
              strokeWidth={1.6}
              className={isFav ? 'fill-[#FFBC48] text-[#FFBC48]' : ''}
            />
          </button>

          <ShareMenu
            url={shareUrl}
            title="AR3K Studio"
            onFeedback={onFeedback}
            iconSize={16}
            strokeWidth={1.6}
            ariaLabel="Share photo"
            buttonClassName="min-w-[34px] sm:min-w-[38px] min-h-[38px] inline-flex items-center justify-center hover:text-[#FFBC48] transition-colors"
          />

          <button
            type="button"
            onClick={() => {
              resetZoom();
              setSlideshowPlaying((p) => !p);
            }}
            aria-label={slideshowPlaying ? 'Pause slideshow' : 'Play slideshow'}
            className="min-w-[34px] sm:min-w-[38px] min-h-[38px] inline-flex items-center justify-center hover:text-[#FFBC48] transition-colors"
          >
            {slideshowPlaying ? (
              <Pause size={16} strokeWidth={1.6} />
            ) : (
              <Play size={16} strokeWidth={1.6} />
            )}
          </button>
        </div>
      </div>

      {/* Swipeable / Zoomable Center Media Stage */}
      <div
        ref={stageRef}
        className={`relative flex-1 flex items-center justify-center px-4 md:px-14 overflow-hidden ${
          isVideo ? 'touch-pan-y' : 'touch-none'
        } ${isZoomed ? (isPanning ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-zoom-in'}`}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUpOrLeave}
        onMouseLeave={handleMouseUpOrLeave}
        onDoubleClick={handleDoubleClick}
      >
        <div
          key={item.id}
          className="max-w-full max-h-full flex items-center justify-center"
          style={{
            transform: transformValue,
            transition:
              isDragging || isPanning || pinchRef.current
                ? 'none'
                : 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease',
            animation:
              !isZoomed && slideDir !== 0
                ? `${slideDir > 0 ? 'slideFromRight' : 'slideFromLeft'} 240ms cubic-bezier(0.22, 1, 0.36, 1)`
                : undefined,
            willChange: 'transform',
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
              ref={imgRef}
              src={item.src}
              alt={item.alt}
              draggable={false}
              onContextMenu={(e) => e.preventDefault()}
              className="max-h-[68vh] max-w-[92vw] md:max-w-[84vw] object-contain select-none"
            />
          )}
        </div>
      </div>

      {/* Bottom Pagination Dots + Counter */}
      <div className="relative z-10 w-full px-4 pb-6 pt-3 flex flex-col items-center gap-3">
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
                    resetZoom();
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
