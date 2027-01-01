import { useEffect, useState, useRef, useCallback, MouseEvent, PointerEvent } from 'react';
import { createPortal } from 'react-dom';
import gsap from 'gsap';
import { ChevronLeft, ChevronRight, X, Expand } from 'lucide-react';
import { GALLERY, GalleryItem } from '../data/portfolio';
import { cursorBus } from '../lib/scrollState';
import { microSound } from '../lib/sound';

/**
 * Interactive 3D-tilting glossy archival print card that reacts to mouse proximity!
 */
function TiltPrintCard({
  item,
  isSelected,
  onClick,
}: {
  item: GalleryItem;
  isSelected: boolean;
  onClick: () => void;
}) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });

  const onMove = (e: MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 18,
      ry: (px - 0.5) * 20,
      gx: px * 100,
      gy: py * 100,
      active: true,
    });
  };

  const onLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
    cursorBus.reset();
  };

  return (
    <button
      type="button"
      onClick={onClick}
      onMouseMove={onMove}
      onMouseEnter={() => cursorBus.set({ label: 'ZOOM', mode: 'label' })}
      onMouseLeave={onLeave}
      className="group text-left space-y-2.5 focus:outline-none"
      style={{ perspective: '900px' }}
    >
      <div
        className={`relative overflow-hidden rounded-2xl aspect-[4/5] bg-[#DFDAD0] border transition-all duration-200 ease-out ${
          isSelected
            ? 'border-[#FF4D29] ring-2 ring-[#FF4D29]/35 shadow-xl'
            : 'border-black/10 group-hover:border-black/35 group-hover:shadow-2xl'
        }`}
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) scale(${tilt.active ? 1.06 : 1})`,
          transformStyle: 'preserve-3d',
        }}
      >
        <img
          src={item.image}
          alt={item.title}
          loading="lazy"
          className="w-full h-full object-cover"
        />
        {/* Live glossy light reflection sweeping across print as cursor moves */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-200"
          style={{
            opacity: tilt.active ? 0.55 : 0,
            background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.65), transparent 58%)`,
            mixBlendMode: 'overlay',
          }}
        />
        <span className="absolute bottom-2.5 right-2.5 h-7 w-7 rounded-full bg-black/75 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
          <Expand className="w-3 h-3" />
        </span>
      </div>
      <div className="px-0.5">
        <span className="block font-mono text-[9px] uppercase tracking-[0.16em] text-[#FF4D29]">
          {item.index}
        </span>
        <span className="block font-display text-[12.5px] font-medium text-[#111111] truncate">
          {item.title}
        </span>
      </div>
    </button>
  );
}

/**
 * 06 / Visual Exhibition Gallery (#EFECE4 Warm Archival Paper):
 * Radical Face dotted hairline grid + 3-up faded-neighbor carousel +
 * 6 interactive 3D-tilt specular prints reacting to mouse pointer!
 */
export function Gallery() {
  const [featuredIdx, setFeaturedIdx] = useState(0);
  const [prevFeaturedIdx, setPrevFeaturedIdx] = useState<number | null>(null);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [transitionKey, setTransitionKey] = useState(0);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [lightboxDir, setLightboxDir] = useState<1 | -1>(1);
  const [dragOffset, setDragOffset] = useState(0);

  const stageRef = useRef<HTMLDivElement>(null);
  const incomingRef = useRef<HTMLImageElement>(null);
  const outgoingRef = useRef<HTMLImageElement>(null);
  const leftCardRef = useRef<HTMLButtonElement>(null);
  const rightCardRef = useRef<HTMLButtonElement>(null);
  const captionRef = useRef<HTMLDivElement>(null);
  const lightboxImgRef = useRef<HTMLImageElement>(null);
  const dragRef = useRef({ active: false, startX: 0, moved: 0 });

  const total = GALLERY.length;
  const prevIdx = (featuredIdx - 1 + total) % total;
  const nextIdx = (featuredIdx + 1) % total;
  const activePrint = lightboxIdx !== null ? GALLERY[lightboxIdx] : null;

  const goTo = useCallback(
    (next: number, forcedDir?: 1 | -1) => {
      const target = ((next % total) + total) % total;
      if (target === featuredIdx) return;
      const forwardDist = (target - featuredIdx + total) % total;
      const backwardDist = (featuredIdx - target + total) % total;
      const dir: 1 | -1 = forcedDir ?? (forwardDist <= backwardDist ? 1 : -1);
      microSound.playSwoosh(dir);
      setPrevFeaturedIdx(featuredIdx);
      setDirection(dir);
      setFeaturedIdx(target);
      setTransitionKey((k) => k + 1);
    },
    [featuredIdx, total]
  );

  const handlePrev = useCallback(() => goTo(prevIdx, -1), [goTo, prevIdx]);
  const handleNext = useCallback(() => goTo(nextIdx, 1), [goTo, nextIdx]);

  const stepLightbox = useCallback(
    (dir: 1 | -1) => {
      microSound.playSwoosh(dir);
      setLightboxDir(dir);
      setLightboxIdx((i) => ((i ?? 0) + dir + total) % total);
    },
    [total]
  );

  // Silky directional GSAP film-slide animation on every slide switch
  useEffect(() => {
    if (transitionKey === 0) return;

    const ctx = gsap.context(() => {
      if (incomingRef.current) {
        gsap.fromTo(
          incomingRef.current,
          { xPercent: direction * 18, scale: 1.09, opacity: 0.25 },
          {
            xPercent: 0,
            scale: 1,
            opacity: 1,
            duration: 0.85,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          }
        );
      }
      if (outgoingRef.current) {
        gsap.fromTo(
          outgoingRef.current,
          { xPercent: 0, scale: 1, opacity: 1 },
          {
            xPercent: -direction * 22,
            scale: 0.96,
            opacity: 0,
            duration: 0.72,
            ease: 'power3.out',
            onComplete: () => setPrevFeaturedIdx(null),
          }
        );
      }
      if (leftCardRef.current) {
        gsap.fromTo(
          leftCardRef.current,
          { x: direction * 34, opacity: 0.1, scale: 0.94 },
          {
            x: 0,
            opacity: 0.4,
            scale: 1,
            duration: 0.72,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          }
        );
      }
      if (rightCardRef.current) {
        gsap.fromTo(
          rightCardRef.current,
          { x: direction * 34, opacity: 0.1, scale: 0.94 },
          {
            x: 0,
            opacity: 0.4,
            scale: 1,
            duration: 0.72,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          }
        );
      }
      if (captionRef.current) {
        gsap.fromTo(
          captionRef.current,
          { y: direction * 14, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.55,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          }
        );
      }
    }, stageRef);

    return () => ctx.revert();
  }, [transitionKey, direction]);

  // Animate lightbox photo entrance & switches
  useEffect(() => {
    if (lightboxIdx === null || !lightboxImgRef.current) return;
    gsap.fromTo(
      lightboxImgRef.current,
      { x: lightboxDir * 44, scale: 0.95, opacity: 0 },
      {
        x: 0,
        scale: 1,
        opacity: 1,
        duration: 0.5,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      }
    );
  }, [lightboxIdx, lightboxDir]);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight') stepLightbox(1);
      if (e.key === 'ArrowLeft') stepLightbox(-1);
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [lightboxIdx, stepLightbox]);

  // Smooth touch & mouse drag swipe on featured center card
  const onStagePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    dragRef.current = { active: true, startX: e.clientX, moved: 0 };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onStagePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    dragRef.current.moved = Math.abs(dx);
    setDragOffset(Math.max(-90, Math.min(90, dx * 0.45)));
  };

  const onStagePointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    const moved = dragRef.current.moved;
    dragRef.current.active = false;
    setDragOffset(0);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    if (dx < -45) {
      handleNext();
    } else if (dx > 45) {
      handlePrev();
    } else if (moved < 10) {
      setLightboxDir(1);
      setLightboxIdx(featuredIdx);
    }
  };

  return (
    <>
      <section
        id="gallery"
        data-theme="light"
        className="relative z-20 bg-[#EFECE4] text-[#111111] py-28 md:py-36 px-5 md:px-10 rounded-t-[36px] md:rounded-t-[52px] -mt-[38px] md:-mt-[54px]"
      >
        <div className="max-w-[1680px] mx-auto">
          <div className="dotted-t pt-7 mb-12 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="font-mono text-[10.5px] uppercase tracking-[0.22em] text-black/55 block mb-2">
                06 / Visual Archive · Drag or click prev/next · Hover prints in 3D
              </span>
              <h2 className="font-poster uppercase text-[clamp(3.2rem,8vw,7.4rem)] leading-[0.86] text-[#111111]">
                VISUAL
                <span className="font-serif italic font-normal lowercase text-[#FF4D29] text-[0.72em] ml-3">
                  gallery
                </span>
              </h2>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handlePrev}
                className="rounded-full bg-[#111111] text-[#EFECE4] px-5 py-2 font-mono text-[10px] uppercase tracking-[0.16em] hover:bg-[#FF4D29] active:scale-95 transition-all"
              >
                prev
              </button>

              {/* Animated slide progress dots */}
              <div
                className="hidden sm:flex items-center gap-1.5 rounded-full bg-black/[0.06] px-2.5 py-2"
                role="tablist"
                aria-label="Gallery slides"
              >
                {GALLERY.map((item, idx) => {
                  const active = idx === featuredIdx;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      aria-label={`Jump to ${item.index}: ${item.title}`}
                      onClick={() => goTo(idx)}
                      className={`h-1.5 rounded-full transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                        active
                          ? 'w-7 bg-[#FF4D29]'
                          : 'w-1.5 bg-black/25 hover:bg-black/55'
                      }`}
                    />
                  );
                })}
              </div>

              <button
                type="button"
                onClick={handleNext}
                className="rounded-full bg-[#111111] text-[#EFECE4] px-5 py-2 font-mono text-[10px] uppercase tracking-[0.16em] hover:bg-[#FF4D29] active:scale-95 transition-all"
              >
                next
              </button>
            </div>
          </div>

          {/* 3-Up Faded-Neighbor Showcase Carousel */}
          <div
            ref={stageRef}
            className="grid grid-cols-1 md:grid-cols-12 gap-5 md:gap-7 items-center pb-16 dotted-b"
          >
            <button
              ref={leftCardRef}
              type="button"
              onClick={handlePrev}
              onMouseEnter={() => cursorBus.set({ label: 'PREV', mode: 'label' })}
              onMouseLeave={() => cursorBus.reset()}
              className="hidden md:block md:col-span-3 overflow-hidden rounded-2xl aspect-[4/5] bg-[#E5E0D5] opacity-40 grayscale hover:opacity-85 hover:grayscale-0 hover:scale-[1.02] transition-all duration-500 will-change-transform"
            >
              <img
                key={`left-${prevIdx}`}
                src={GALLERY[prevIdx].image}
                alt={GALLERY[prevIdx].title}
                className="w-full h-full object-cover"
              />
            </button>

            <div className="md:col-span-6 space-y-4">
              <div
                onPointerDown={onStagePointerDown}
                onPointerMove={onStagePointerMove}
                onPointerUp={onStagePointerUp}
                onPointerCancel={onStagePointerUp}
                onMouseEnter={() => cursorBus.set({ label: 'DRAG', mode: 'label' })}
                onMouseLeave={() => cursorBus.reset()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowRight') handleNext();
                  if (e.key === 'ArrowLeft') handlePrev();
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setLightboxDir(1);
                    setLightboxIdx(featuredIdx);
                  }
                }}
                style={{
                  transform: `translate3d(${dragOffset}px, 0, 0) rotate(${dragOffset * 0.025}deg)`,
                  transition: dragRef.current.active ? 'none' : 'transform 0.45s cubic-bezier(0.16, 1, 0.3, 1)',
                }}
                className="group relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-[#111111] shadow-[0_32px_70px_-28px_rgba(0,0,0,0.45)] cursor-grab active:cursor-grabbing select-none touch-pan-y"
              >
                {prevFeaturedIdx !== null && prevFeaturedIdx !== featuredIdx && (
                  <img
                    ref={outgoingRef}
                    key={`out-${transitionKey}-${prevFeaturedIdx}`}
                    src={GALLERY[prevFeaturedIdx].image}
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    className="pointer-events-none absolute inset-0 w-full h-full object-cover will-change-transform"
                  />
                )}
                <img
                  ref={incomingRef}
                  key={`in-${transitionKey}-${featuredIdx}`}
                  src={GALLERY[featuredIdx].image}
                  alt={GALLERY[featuredIdx].title}
                  draggable={false}
                  className="pointer-events-none relative z-10 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 will-change-transform"
                />
                <span className="z-20 absolute top-4 right-4 h-9 w-9 rounded-full bg-black/75 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <Expand className="w-4 h-4" />
                </span>
              </div>

              <div ref={captionRef} className="space-y-1.5 will-change-transform">
                <div className="flex items-baseline justify-between gap-4 px-1">
                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#FF4D29] mr-2.5">
                      {GALLERY[featuredIdx].index}
                    </span>
                    <span className="font-serif italic text-xl md:text-2xl text-[#111111]">
                      {GALLERY[featuredIdx].title}
                    </span>
                  </div>
                  <span className="font-mono text-[10px] text-black/45 tabular-nums">
                    {String(featuredIdx + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
                  </span>
                </div>
                <p className="font-serif text-[15px] text-black/60 px-1">
                  {GALLERY[featuredIdx].caption}
                </p>
              </div>
            </div>

            <button
              ref={rightCardRef}
              type="button"
              onClick={handleNext}
              onMouseEnter={() => cursorBus.set({ label: 'NEXT', mode: 'label' })}
              onMouseLeave={() => cursorBus.reset()}
              className="hidden md:block md:col-span-3 overflow-hidden rounded-2xl aspect-[4/5] bg-[#E5E0D5] opacity-40 grayscale hover:opacity-85 hover:grayscale-0 hover:scale-[1.02] transition-all duration-500 will-change-transform"
            >
              <img
                key={`right-${nextIdx}`}
                src={GALLERY[nextIdx].image}
                alt={GALLERY[nextIdx].title}
                className="w-full h-full object-cover"
              />
            </button>
          </div>

          {/* 3D Mouse-Tilt Glossy Print Wall */}
          <div className="pt-12 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-5">
            {GALLERY.map((item, idx) => (
              <TiltPrintCard
                key={item.id}
                item={item}
                isSelected={idx === featuredIdx}
                onClick={() => {
                  goTo(idx);
                  setLightboxDir(1);
                  setLightboxIdx(idx);
                }}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Fullscreen Lightbox */}
      {activePrint &&
        lightboxIdx !== null &&
        createPortal(
          <div
            className="fixed inset-0 z-[195] flex flex-col justify-between bg-[#050507]/96 backdrop-blur-md p-5 md:p-10 text-[#FAF8F4]"
            role="dialog"
            aria-modal="true"
            aria-label={activePrint.title}
            onClick={() => setLightboxIdx(null)}
          >
            <div
              className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.2em] text-[#ABA69E]"
              onClick={(e) => e.stopPropagation()}
            >
              <span>
                {activePrint.index} — {String(lightboxIdx + 1).padStart(2, '0')} /{' '}
                {String(total).padStart(2, '0')}
              </span>
              <button
                type="button"
                onClick={() => setLightboxIdx(null)}
                aria-label="Close lightbox"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 hover:bg-[#FF4D29] hover:border-[#FF4D29] hover:text-[#050507] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div
              className="relative my-auto flex items-center justify-center gap-4 md:gap-8 py-4 max-h-[72vh]"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => stepLightbox(-1)}
                aria-label="Previous photo"
                className="hidden sm:inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-white/20 hover:border-[#FF4D29] hover:text-[#FF4D29] transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              <img
                ref={lightboxImgRef}
                key={`lb-${lightboxIdx}`}
                src={activePrint.image}
                alt={activePrint.title}
                className="max-h-[68vh] max-w-[82vw] md:max-w-[70vw] object-contain rounded-xl border border-white/10 will-change-transform"
              />

              <button
                type="button"
                onClick={() => stepLightbox(1)}
                aria-label="Next photo"
                className="hidden sm:inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-white/20 hover:border-[#FF4D29] hover:text-[#FF4D29] transition-colors"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            <div
              className="flex flex-wrap items-end justify-between gap-4 border-t border-white/10 pt-5"
              onClick={(e) => e.stopPropagation()}
            >
              <div>
                <h4 className="font-display text-xl md:text-2xl font-medium">
                  {activePrint.title}
                </h4>
                <p className="mt-1 text-[13px] text-[#ABA69E] max-w-[54ch]">
                  {activePrint.caption}
                </p>
              </div>
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/45">
                Archival Frame · {activePrint.location}
              </span>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
