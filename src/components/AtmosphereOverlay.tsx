import { useEffect, useRef } from 'react';

/**
 * Ambient editorial atmosphere layer:
 * 1) Subtle animated SVG film grain overlay (ultra-light 3% texture, zero GPU stall).
 * 2) Soft cursor-following vermilion/ivory spotlight (desktop pointer: fine only).
 */
export function AtmosphereOverlay() {
  const spotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isFinePointer = window.matchMedia('(pointer: fine)').matches;
    const spot = spotRef.current;
    if (!spot || prefersReduced || !isFinePointer) return;

    let tx = window.innerWidth * 0.5;
    let ty = window.innerHeight * 0.5;
    let cx = tx;
    let cy = ty;
    let raf = 0;

    const onMove = (e: MouseEvent) => {
      tx = e.clientX;
      ty = e.clientY;
    };

    const tick = () => {
      const dx = tx - cx;
      const dy = ty - cy;
      if (Math.abs(dx) > 0.25 || Math.abs(dy) > 0.25) {
        cx += dx * 0.085;
        cy += dy * 0.085;
        spot.style.transform = `translate3d(${(cx - 240).toFixed(1)}px, ${(cy - 240).toFixed(1)}px, 0)`;
      }
      raf = requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('mousemove', onMove);
    };
  }, []);

  return (
    <>
      {/* Ultra-light GPU-promoted static film grain (zero repaint jank) */}
      <div
        aria-hidden="true"
        className="film-grain pointer-events-none fixed inset-0 z-[55] opacity-[0.028]"
      />

      {/* Soft cursor-following ambient spotlight (desktop only) */}
      <div
        ref={spotRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[54] hidden md:block h-[480px] w-[480px] rounded-full will-change-transform"
        style={{
          background:
            'radial-gradient(circle, rgba(255,77,41,0.085) 0%, rgba(255,77,41,0.02) 40%, transparent 72%)',
        }}
      />
    </>
  );
}
