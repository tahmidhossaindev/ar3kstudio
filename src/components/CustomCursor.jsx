import { useEffect, useRef, useState } from 'react';

/**
 * Minimal glowing white circle cursor (#FFFFFF) with compact sizing.
 */
export default function CustomCursor() {
  const cursorRef = useRef(null);
  const posRef = useRef({ x: -100, y: -100 });
  const targetRef = useRef({ x: -100, y: -100 });
  const [enabled, setEnabled] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const media = window.matchMedia('(pointer: fine)');
    setEnabled(media.matches);
    const onChange = (e) => setEnabled(e.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const isInteractive = (el) =>
      Boolean(
        el?.closest?.(
          'a, button, [role="button"], input, textarea, select, [data-cursor="glow"]'
        )
      );

    const onMove = (e) => {
      targetRef.current = { x: e.clientX, y: e.clientY };
      setVisible(true);
      setHovering(isInteractive(e.target));
    };

    const onDown = () => setPressed(true);
    const onUp = () => setPressed(false);
    const onLeave = () => setVisible(false);

    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('mousedown', onDown);
    window.addEventListener('mouseup', onUp);
    document.addEventListener('mouseleave', onLeave);

    let rafId;
    const loop = () => {
      const dx = targetRef.current.x - posRef.current.x;
      const dy = targetRef.current.y - posRef.current.y;
      posRef.current.x += dx * 0.24;
      posRef.current.y += dy * 0.24;

      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${posRef.current.x}px, ${posRef.current.y}px, 0)`;
      }
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('mouseup', onUp);
      document.removeEventListener('mouseleave', onLeave);
      cancelAnimationFrame(rafId);
    };
  }, [enabled]);

  if (!enabled) return null;

  const size = hovering ? (pressed ? 11 : 14) : 6;

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      className="fixed top-0 left-0 pointer-events-none z-[9999]"
      style={{ opacity: visible ? 1 : 0 }}
    >
      <div
        className="-translate-x-1/2 -translate-y-1/2 rounded-full bg-white"
        style={{
          width: `${size}px`,
          height: `${size}px`,
          boxShadow: hovering
            ? '0 0 12px 3px rgba(255, 255, 255, 0.55), 0 0 26px 6px rgba(255, 255, 255, 0.22)'
            : '0 0 7px 1px rgba(255, 255, 255, 0.38)',
          transition:
            'width 280ms cubic-bezier(0.34, 1.56, 0.64, 1), height 280ms cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 220ms ease',
        }}
      />
    </div>
  );
}
