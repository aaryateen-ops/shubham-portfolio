import { useEffect, useState, useRef, useCallback, MouseEvent, PointerEvent } from 'react';
import { createPortal } from 'react-dom';
import gsap from 'gsap';
import { ChevronLeft, ChevronRight, X, Expand, ArrowUp } from 'lucide-react';
import { GALLERY, GalleryItem } from '../data/portfolio';
import { cursorBus } from '../lib/scrollState';
import { microSound } from '../lib/sound';
import { Magnetic } from './Magnetic';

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
 * 06 / iOS App-Switcher Swipe-to-Throw Visual Gallery:
 * Top card can be dragged & flicked UP (like dismissing an open iPhone app!),
 * LEFT, or RIGHT — flying smoothly off-deck while the stacked cards behind
 * spring forward with juicy perspective bounce!
 */
export function Gallery() {
  const [featuredIdx, setFeaturedIdx] = useState(0);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [lightboxDir, setLightboxDir] = useState<1 | -1>(1);
  const [drag, setDrag] = useState({ x: 0, y: 0, active: false });
  const [throwing, setThrowing] = useState<{
    idx: number;
    fx: number;
    fy: number;
    fr: number;
    tx: number;
    ty: number;
    rot: number;
  } | null>(null);

  const captionRef = useRef<HTMLDivElement>(null);
  const lightboxImgRef = useRef<HTMLImageElement>(null);
  const dragRef = useRef({
    active: false,
    startX: 0,
    startY: 0,
    moved: 0,
    startTime: 0,
  });
  const throwTimerRef = useRef<number | null>(null);

  const total = GALLERY.length;
  const activePrint = lightboxIdx !== null ? GALLERY[lightboxIdx] : null;

  useEffect(() => {
    return () => {
      if (throwTimerRef.current) window.clearTimeout(throwTimerRef.current);
    };
  }, []);

  // Animate caption glide smoothly on active card change
  useEffect(() => {
    if (!captionRef.current) return;
    gsap.fromTo(
      captionRef.current,
      { y: 14, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.48, ease: 'power3.out', clearProps: 'transform,opacity' }
    );
  }, [featuredIdx]);

  const throwTo = useCallback(
    (
      targetIdx: number,
      vector: { tx: number; ty: number; rot: number; fx?: number; fy?: number; fr?: number }
    ) => {
      if (throwing) return;
      const target = ((targetIdx % total) + total) % total;
      if (target === featuredIdx) return;

      microSound.playSwoosh(vector.tx < 0 ? -1 : 1);
      cursorBus.reset();
      setThrowing({
        idx: featuredIdx,
        fx: vector.fx ?? 0,
        fy: vector.fy ?? 0,
        fr: vector.fr ?? 0,
        tx: vector.tx,
        ty: vector.ty,
        rot: vector.rot,
      });
      setDrag({ x: 0, y: 0, active: false });
      setFeaturedIdx(target);

      if (throwTimerRef.current) window.clearTimeout(throwTimerRef.current);
      throwTimerRef.current = window.setTimeout(() => {
        setThrowing(null);
      }, 420);
    },
    [featuredIdx, throwing, total]
  );

  const handleNext = useCallback(
    () => throwTo(featuredIdx + 1, { tx: -520, ty: -90, rot: -16 }),
    [featuredIdx, throwTo]
  );

  const handlePrev = useCallback(
    () => throwTo(featuredIdx - 1, { tx: 520, ty: -90, rot: 16 }),
    [featuredIdx, throwTo]
  );

  const handleDismissUp = useCallback(
    () => throwTo(featuredIdx + 1, { tx: 0, ty: -560, rot: 6 }),
    [featuredIdx, throwTo]
  );

  const goTo = useCallback(
    (idx: number) => {
      const target = ((idx % total) + total) % total;
      if (target === featuredIdx) return;
      const forward = (target - featuredIdx + total) % total;
      const backward = (featuredIdx - target + total) % total;
      if (forward <= backward) {
        throwTo(target, { tx: -480, ty: -80, rot: -14 });
      } else {
        throwTo(target, { tx: 480, ty: -80, rot: 14 });
      }
    },
    [featuredIdx, throwTo, total]
  );

  const stepLightbox = useCallback(
    (dir: 1 | -1) => {
      microSound.playSwoosh(dir);
      setLightboxDir(dir);
      setLightboxIdx((i) => ((i ?? 0) + dir + total) % total);
    },
    [total]
  );

  useEffect(() => {
    if (lightboxIdx === null || !lightboxImgRef.current) return;
    gsap.fromTo(
      lightboxImgRef.current,
      { x: lightboxDir * 44, scale: 0.95, opacity: 0 },
      { x: 0, scale: 1, opacity: 1, duration: 0.5, ease: 'power3.out', clearProps: 'transform,opacity' }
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

  // Tactile iOS drag/flick gestures on the top deck card
  const onDeckPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (throwing) return;
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      moved: 0,
      startTime: performance.now(),
    };
    setDrag({ x: 0, y: 0, active: true });
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onDeckPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    dragRef.current.moved = Math.hypot(dx, dy);
    // Allow free left/right fling + upward iOS app-close flick (soft resistance downward)
    const dampedY = dy < 0 ? dy : dy * 0.25;
    setDrag({ x: dx, y: dampedY, active: true });
  };

  const onDeckPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    const dt = Math.max(16, performance.now() - dragRef.current.startTime);
    const vx = dx / dt;
    const vy = dy / dt;
    const moved = dragRef.current.moved;

    dragRef.current.active = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    const startRot = Math.max(-14, Math.min(14, dx * 0.04));

    // Flick UP like closing an iPhone app!
    if (dy < -85 || vy < -0.55) {
      throwTo(featuredIdx + 1, {
        fx: dx,
        fy: dy < 0 ? dy : dy * 0.25,
        fr: startRot,
        tx: dx * 1.35,
        ty: -620,
        rot: Math.max(-18, Math.min(18, dx * 0.06)),
      });
      return;
    }

    // Fling LEFT -> next card
    if (dx < -90 || vx < -0.55) {
      throwTo(featuredIdx + 1, {
        fx: dx,
        fy: dy < 0 ? dy : dy * 0.25,
        fr: startRot,
        tx: -580,
        ty: Math.min(0, dy) * 0.6 - 70,
        rot: -18,
      });
      return;
    }

    // Fling RIGHT -> prev card
    if (dx > 90 || vx > 0.55) {
      throwTo(featuredIdx - 1, {
        fx: dx,
        fy: dy < 0 ? dy : dy * 0.25,
        fr: startRot,
        tx: 580,
        ty: Math.min(0, dy) * 0.6 - 70,
        rot: 18,
      });
      return;
    }

    // Gentle release -> spring snap back (or open lightbox on clean tap!)
    setDrag({ x: 0, y: 0, active: false });
    const rect = e.currentTarget.getBoundingClientRect();
    if (
      e.clientX < rect.left ||
      e.clientX > rect.right ||
      e.clientY < rect.top ||
      e.clientY > rect.bottom
    ) {
      cursorBus.reset();
    }
    if (moved < 10) {
      setLightboxDir(1);
      setLightboxIdx(featuredIdx);
    }
  };

  // Visual badge while dragging top card
  const dragIntent =
    drag.active && drag.y < -45
      ? 'DISMISS ↑'
      : drag.active && drag.x < -50
      ? 'NEXT →'
      : drag.active && drag.x > 50
      ? '← PREV'
      : null;

  // Always render every card with stable key={item.id} so transitions never remount/flash!
  const pull = drag.active ? Math.min(1, Math.hypot(drag.x, drag.y) / 180) : 0;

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
                06 / Visual Archive · Flick card ↑ ← → like iOS Apps
              </span>
              <h2
                data-reveal-headline
                data-velocity-skew
                className="font-poster uppercase text-[clamp(3.2rem,8vw,7.4rem)] leading-[0.86] text-[#111111]"
              >
                VISUAL
                <span className="font-serif italic font-normal lowercase text-[#FF4D29] text-[0.72em] ml-3">
                  gallery
                </span>
              </h2>
            </div>

            <div className="flex items-center gap-3">
              <Magnetic strength={0.3}>
                <button
                  type="button"
                  onClick={handlePrev}
                  className="rounded-full bg-[#111111] text-[#EFECE4] px-5 py-2 font-mono text-[10px] uppercase tracking-[0.16em] hover:bg-[#FF4D29] active:scale-95 transition-all"
                >
                  prev
                </button>
              </Magnetic>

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
                        active ? 'w-7 bg-[#FF4D29]' : 'w-1.5 bg-black/25 hover:bg-black/55'
                      }`}
                    />
                  );
                })}
              </div>

              <Magnetic strength={0.3}>
                <button
                  type="button"
                  onClick={handleNext}
                  className="rounded-full bg-[#111111] text-[#EFECE4] px-5 py-2 font-mono text-[10px] uppercase tracking-[0.16em] hover:bg-[#FF4D29] active:scale-95 transition-all"
                >
                  next
                </button>
              </Magnetic>
            </div>
          </div>

          {/* Physical 3D iOS App-Switcher Swipe-to-Throw Photo Deck */}
          <div className="pb-16 dotted-b grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* LEFT — Active card info & quick dismiss control */}
            <div ref={captionRef} className="lg:col-span-4 space-y-5 order-2 lg:order-1 will-change-transform">
              <div className="inline-flex items-center gap-2 rounded-full bg-black/[0.06] px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-black/65">
                <span className="h-1.5 w-1.5 rounded-full bg-[#FF4D29]" />
                <span>{GALLERY[featuredIdx].index}</span>
                <span className="opacity-40">·</span>
                <span className="tabular-nums font-medium text-[#111111]">
                  {String(featuredIdx + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
                </span>
              </div>

              <h3 className="font-serif italic text-[clamp(2.2rem,4vw,3.4rem)] leading-[1.02] text-[#111111]">
                {GALLERY[featuredIdx].title}
              </h3>

              <p className="font-serif text-[16px] leading-[1.65] text-black/65 max-w-[38ch]">
                {GALLERY[featuredIdx].caption}
              </p>

              <p className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-black/45">
                {GALLERY[featuredIdx].location} · {GALLERY[featuredIdx].date}
              </p>

              <div className="flex flex-wrap items-center gap-2.5 pt-2">
                <Magnetic strength={0.28}>
                  <button
                    type="button"
                    onClick={handleDismissUp}
                    className="inline-flex items-center gap-2 rounded-full bg-[#FF4D29] text-[#050507] px-5 py-2.5 font-mono text-[10px] font-medium uppercase tracking-[0.16em] hover:bg-[#111111] hover:text-[#EFECE4] transition-colors"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                    <span>Flick Next</span>
                  </button>
                </Magnetic>
                <button
                  type="button"
                  onClick={() => {
                    setLightboxDir(1);
                    setLightboxIdx(featuredIdx);
                  }}
                  className="inline-flex items-center gap-2 rounded-full border border-black/20 px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#111111] hover:border-[#111111] transition-colors"
                >
                  <Expand className="w-3.5 h-3.5" />
                  <span>Full Zoom</span>
                </button>
              </div>
            </div>

            {/* RIGHT — Real 3D Fanned Stacked Card Deck */}
            <div className="lg:col-span-8 order-1 lg:order-2 flex flex-col items-center">
              <div
                className="relative w-full max-w-[600px] aspect-[4/3] my-10 select-none"
                style={{ perspective: '1400px' }}
              >
                {/* Render all cards with stable key={item.id} for buttery zero-flash spring transitions */}
                {GALLERY.map((item, idx) => {
                  const depth = (idx - featuredIdx + total) % total;
                  const isTop = depth === 0;
                  const isHidden = depth > 3;

                  const effDepth = Math.max(0, Math.min(3, depth) - pull * 0.85);
                  const scale = isHidden ? 0.78 : 1 - effDepth * 0.065;
                  const offsetY = isHidden ? -52 : -effDepth * 22;
                  const offsetX =
                    depth === 1
                      ? 24 * (1 - pull)
                      : depth === 2
                      ? -20 * (1 - pull)
                      : depth === 3
                      ? 12 * (1 - pull)
                      : 0;
                  const rotZ =
                    depth === 1
                      ? 3.8 * (1 - pull)
                      : depth === 2
                      ? -3.4 * (1 - pull)
                      : depth === 3
                      ? 1.9 * (1 - pull)
                      : 0;

                  const isBeingThrown = throwing?.idx === idx;
                  const clampRot = Math.max(-14, Math.min(14, drag.x * 0.04));

                  const transform = isTop
                    ? `translate3d(${drag.x}px, ${drag.y}px, 0) rotate(${clampRot}deg) scale(${drag.active ? 1.02 : 1})`
                    : `translate3d(${offsetX}px, ${offsetY}px, ${-effDepth * 36}px) rotate(${rotZ}deg) scale(${scale})`;

                  return (
                    <div
                      key={item.id}
                      onPointerDown={isTop ? onDeckPointerDown : undefined}
                      onPointerMove={isTop ? onDeckPointerMove : undefined}
                      onPointerUp={isTop ? onDeckPointerUp : undefined}
                      onPointerCancel={isTop ? onDeckPointerUp : undefined}
                      onMouseEnter={
                        isTop ? () => cursorBus.set({ label: 'FLICK', mode: 'label' }) : undefined
                      }
                      onMouseLeave={isTop ? () => cursorBus.reset() : undefined}
                      onClick={!isTop && !isHidden ? () => goTo(idx) : undefined}
                      role="button"
                      tabIndex={isTop ? 0 : -1}
                      aria-hidden={isHidden || isBeingThrown}
                      onKeyDown={
                        isTop
                          ? (e) => {
                              if (e.key === 'ArrowRight' || e.key === 'ArrowUp') handleNext();
                              if (e.key === 'ArrowLeft') handlePrev();
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                setLightboxDir(1);
                                setLightboxIdx(featuredIdx);
                              }
                            }
                          : undefined
                      }
                      aria-label={isTop ? `${item.title} — drag to flick or tap to zoom` : `Bring ${item.title} to front`}
                      style={{
                        zIndex: isHidden ? 1 : 40 - depth * 8,
                        transform,
                        opacity: isHidden || isBeingThrown ? 0 : 1 - effDepth * 0.11,
                        pointerEvents: isHidden || isBeingThrown ? 'none' : 'auto',
                        transition:
                          (isTop && drag.active) || isBeingThrown
                            ? 'none'
                            : 'transform 0.52s cubic-bezier(0.22, 1.18, 0.36, 1), opacity 0.35s ease',
                        touchAction: isTop ? 'none' : 'auto',
                      }}
                      className={`absolute inset-0 overflow-hidden rounded-[28px] md:rounded-[34px] bg-[#111111] border border-white/15 will-change-transform ${
                        isTop
                          ? 'cursor-grab active:cursor-grabbing shadow-[0_36px_76px_-22px_rgba(0,0,0,0.48)]'
                          : 'cursor-pointer shadow-[0_22px_50px_-22px_rgba(0,0,0,0.34)]'
                      }`}
                    >
                      <img
                        src={item.image}
                        alt={item.title}
                        draggable={false}
                        className="pointer-events-none w-full h-full object-cover"
                      />

                      <div className="pointer-events-none absolute inset-x-0 top-0 p-4 flex items-center justify-between bg-gradient-to-b from-black/55 to-transparent">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-black/55 px-3 py-1 font-mono text-[9px] uppercase tracking-[0.18em] text-white/95 border border-white/15">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#FF4D29]" />
                          {item.index}
                        </span>
                        {isTop && (
                          <span className="rounded-full bg-black/55 px-3 py-1 font-mono text-[8.5px] uppercase tracking-[0.16em] text-white/80 border border-white/15">
                            Flick ↑ ← →
                          </span>
                        )}
                      </div>

                      {isTop && dragIntent && (
                        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/22">
                          <span className="rounded-full bg-[#FF4D29] text-[#050507] px-5 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.2em] shadow-xl">
                            {dragIntent}
                          </span>
                        </div>
                      )}

                      {!isTop && (
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 bg-black"
                          style={{ opacity: Math.min(0.45, effDepth * 0.14) }}
                        />
                      )}
                    </div>
                  );
                })}

                {/* Exiting card flies straight from the exact drag release coordinates! */}
                {throwing && (
                  <div
                    key={`throw-${throwing.idx}-${featuredIdx}`}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 overflow-hidden rounded-[28px] md:rounded-[34px] bg-[#111111] border border-white/20 shadow-[0_40px_90px_-20px_rgba(0,0,0,0.58)] z-50 will-change-transform"
                    style={{
                      ['--from-x' as string]: `${throwing.fx}px`,
                      ['--from-y' as string]: `${throwing.fy}px`,
                      ['--from-r' as string]: `${throwing.fr}deg`,
                      ['--from-s' as string]: throwing.fx || throwing.fy ? '1.02' : '1',
                      ['--throw-x' as string]: `${throwing.tx}px`,
                      ['--throw-y' as string]: `${throwing.ty}px`,
                      ['--throw-r' as string]: `${throwing.rot}deg`,
                      animation: 'iosCardThrow 0.4s cubic-bezier(0.22, 1, 0.36, 1) forwards',
                    }}
                  >
                    <img
                      src={GALLERY[throwing.idx].image}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
              </div>

              <span className="font-mono text-[9.5px] uppercase tracking-[0.2em] text-black/45">
                Drag top card up / left / right to throw · Click peek card to switch
              </span>
            </div>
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
