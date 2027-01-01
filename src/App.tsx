import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CustomCursor } from './components/CustomCursor';
import { Preloader } from './components/Preloader';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { AtmosphereOverlay } from './components/AtmosphereOverlay';
import { KineticEffects } from './components/KineticEffects';
import { ChapterRail } from './components/ChapterRail';
import { scrollState } from './lib/scrollState';
import { microSound } from './lib/sound';

// Code-split below-the-fold sections for faster initial load
const SelectedWork = lazy(() =>
  import('./components/SelectedWork').then((m) => ({ default: m.SelectedWork }))
);
const RotaryAIDial = lazy(() =>
  import('./components/RotaryAIDial').then((m) => ({ default: m.RotaryAIDial }))
);
const Manifesto = lazy(() =>
  import('./components/Manifesto').then((m) => ({ default: m.Manifesto }))
);
const AIStack = lazy(() =>
  import('./components/AIStack').then((m) => ({ default: m.AIStack }))
);
const Showreel = lazy(() =>
  import('./components/Showreel').then((m) => ({ default: m.Showreel }))
);
const Gallery = lazy(() =>
  import('./components/Gallery').then((m) => ({ default: m.Gallery }))
);
const Process = lazy(() =>
  import('./components/Process').then((m) => ({ default: m.Process }))
);
const ContactFooter = lazy(() =>
  import('./components/ContactFooter').then((m) => ({ default: m.ContactFooter }))
);

const KEY_SHORTCUTS: Record<string, string> = {
  '1': '#hero',
  '2': '#work',
  '3': '#dial',
  '4': '#about',
  '5': '#stack',
  '6': '#reel',
  '7': '#gallery',
  '8': '#contact',
};

gsap.registerPlugin(ScrollTrigger);

export function App() {
  const [ready, setReady] = useState(false);
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const lenis = new Lenis({
      lerp: prefersReduced ? 0.2 : 0.085,
      smoothWheel: !prefersReduced,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.3,
    });
    lenisRef.current = lenis;

    const onLenisScroll = (e: { scroll: number; limit: number; velocity: number }) => {
      scrollState.progress = e.limit > 0 ? Math.min(1, Math.max(0, e.scroll / e.limit)) : 0;
      scrollState.velocity = e.velocity;
      ScrollTrigger.update();
    };
    lenis.on('scroll', onLenisScroll);

    const tickerFn = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tickerFn);
    gsap.ticker.lagSmoothing(0);

    const onPointerMove = (e: PointerEvent) => {
      scrollState.pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      scrollState.pointerY = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 650);

    return () => {
      window.clearTimeout(refreshTimer);
      window.removeEventListener('pointermove', onPointerMove);
      gsap.ticker.remove(tickerFn);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const handleScrollTo = useCallback((href: string) => {
    const target = document.querySelector(href);
    if (!target) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target as HTMLElement, { duration: 1.2 });
    } else {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  // Global keyboard shortcuts (1–8) for instant section navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (e.target as HTMLElement | null)?.isContentEditable) {
        return;
      }
      const dest = KEY_SHORTCUTS[e.key];
      if (!dest) return;
      microSound.playClick(580);
      handleScrollTo(dest);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleScrollTo]);

  // Refresh ScrollTrigger once lazy-loaded sections finish mounting
  useEffect(() => {
    const t1 = window.setTimeout(() => ScrollTrigger.refresh(), 900);
    const t2 = window.setTimeout(() => ScrollTrigger.refresh(), 2200);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, []);

  return (
    <div className="relative min-h-screen overflow-x-clip">
      <AtmosphereOverlay />
      <KineticEffects />
      <CustomCursor />
      <Preloader onDone={() => setReady(true)} />
      <Header
        onScrollTo={handleScrollTo}
        onOpenContact={() => setInquiryOpen(true)}
      />
      <ChapterRail onScrollTo={handleScrollTo} />

      <main className="relative z-10">
        {/* 00 · Vyashin × Radical Face — Diagonal Cascade Marquee Hero */}
        <Hero
          ready={ready}
          onScrollTo={handleScrollTo}
          onOpenContact={() => setInquiryOpen(true)}
        />

        <Suspense fallback={<div className="min-h-[40vh]" aria-hidden="true" />}>
          {/* 01 · Adam Perlis #1 — WebGL RGB Liquid-Smear Side-Swipe Carousel (Gallery White) */}
          <SelectedWork />

          {/* 02 · Adam Perlis #2 — Scroll-Driven Curved Rotary AI Dial + Lens-Warp Viewport */}
          <RotaryAIDial />

          {/* 03 · Vyashin — Pitch-Black Bio + ASCII Monogram + Scroll-Illuminated Focus List */}
          <Manifesto />

          {/* 04 · Blueprint Cobalt — 4-Layer 34-Tool Stack + 3-Row Official Logo Marquee */}
          <AIStack />

          {/* 05 · Cinema Shutter Open Showreel */}
          <Showreel />

          {/* 06 · Radical Face — Warm Paper Archival Gallery + 3-Up Faded-Neighbor Carousel */}
          <Gallery />

          {/* 07 · Process Cards */}
          <Process />

          {/* 08 · Dark-Flip Finale + Live-Drawing Handwritten SVG Signature + Horizon Arch */}
          <ContactFooter
            onScrollTo={handleScrollTo}
            inquiryOpen={inquiryOpen}
            setInquiryOpen={setInquiryOpen}
          />
        </Suspense>
      </main>
    </div>
  );
}

export default App;
