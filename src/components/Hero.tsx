import { useEffect, useRef, MouseEvent } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDownRight } from 'lucide-react';
import { PROFILE } from '../data/portfolio';
import { cursorBus } from '../lib/scrollState';
import { Magnetic } from './Magnetic';

gsap.registerPlugin(ScrollTrigger);

const CASCADE_CARDS = [
  { img: '/images/bmw-redline-poster-2.webp', label: 'BMW M4 V15', tag: 'Real AI Edit' },
  { img: '/images/project-aether.webp', label: 'Aether One', tag: '3D Web' },
  { img: '/images/project-veloce.webp', label: 'Veloce Ops', tag: 'AI Agents' },
  { img: '/images/showreel-poster.webp', label: 'Director Cut', tag: '4K Reel' },
  { img: '/images/project-nexus.webp', label: 'Nexus Runtime', tag: 'DeepSeek dsh' },
  { img: '/images/project-kuro.webp', label: 'Kuro Studio', tag: 'Interactive' },
  { img: '/images/gallery-05.webp', label: 'Glass Optics', tag: 'Look-Dev' },
];

/**
 * Sticky Next-Level Scroll-Scrubbed Hero:
 * - At rest (y=0): Bold Vyashin × Radical Face diagonal cascade hero
 * - Mouse move: Subtle 3D depth parallax across headlines & cards
 * - On scroll: Does NOT simply scroll off-screen!
 *   1. "SHUBHAM" rockets RIGHT, "CHAURASIYA." rockets LEFT
 *   2. Diagonal card cascade flattens (-9deg → 0deg), zooms forward & parts vertically
 *   3. A crisp glowing vermilion-rimmed WHITE circular iris portal bursts open
 *      from the center, transforming smoothly into the #FFFFFF Side-Swipe section!
 */
export function Hero({
  ready,
  onScrollTo,
  onOpenContact,
}: {
  ready: boolean;
  onScrollTo: (href: string) => void;
  onOpenContact: () => void;
}) {
  const outerRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const topWordRef = useRef<HTMLSpanElement>(null);
  const bottomWordRef = useRef<HTMLSpanElement>(null);
  const cascadeWrapRef = useRef<HTMLDivElement>(null);
  const topMetaRef = useRef<HTMLDivElement>(null);
  const bottomDockRef = useRef<HTMLDivElement>(null);
  const portalWhiteRef = useRef<HTMLDivElement>(null);
  const portalRingRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const parallaxRef = useRef<HTMLDivElement>(null);

  // Crisp initial entrance right after preloader lifts
  useEffect(() => {
    if (!ready || !outerRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.hero-mega',
        { yPercent: 105, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 1.0,
          stagger: 0.12,
          ease: 'power4.out',
          delay: 0.05,
        }
      );
      gsap.fromTo(
        '.hero-chip',
        { y: 20, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          stagger: 0.08,
          ease: 'power3.out',
          delay: 0.36,
        }
      );
    }, outerRef);
    return () => ctx.revert();
  }, [ready]);

  // Next-level sticky scroll-exit choreography!
  useEffect(() => {
    const outer = outerRef.current;
    if (!outer) return;

    const st = ScrollTrigger.create({
      trigger: outer,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 0.25,
      onUpdate: (self) => {
        const p = self.progress; // 0..1 across sticky hero runway
        const splitEase = Math.pow(p, 1.15);

        // 1. Giant display names split violently outward in opposite directions
        if (topWordRef.current) {
          topWordRef.current.style.transform = `translate3d(${splitEase * 28}vw, ${-splitEase * 6}vh, 0) scale(${1 + splitEase * 0.12})`;
          topWordRef.current.style.opacity = String(Math.max(0, 1 - p * 1.65));
        }
        if (bottomWordRef.current) {
          bottomWordRef.current.style.transform = `translate3d(${-splitEase * 28}vw, ${splitEase * 6}vh, 0) scale(${1 + splitEase * 0.12})`;
          bottomWordRef.current.style.opacity = String(Math.max(0, 1 - p * 1.65));
        }

        // 2. Diagonal cascade straightens horizontally, zooms toward viewer & fades behind portal
        if (cascadeWrapRef.current) {
          const rot = -9 * (1 - Math.min(1, p * 1.4));
          const sc = 1 + Math.pow(p, 1.2) * 0.42;
          const blur = p > 0.32 ? (p - 0.32) * 14 : 0;
          cascadeWrapRef.current.style.transform = `translate3d(-50%, -50%, 0) rotate(${rot}deg) scale(${sc})`;
          cascadeWrapRef.current.style.filter = blur > 0.1 ? `blur(${blur}px)` : 'none';
          cascadeWrapRef.current.style.opacity = String(Math.max(0, 1 - Math.max(0, p - 0.55) * 2.5));
        }

        // 3. Corner chips drift gently off opposite corners
        if (topMetaRef.current) {
          topMetaRef.current.style.transform = `translate3d(${-splitEase * 80}px, ${-splitEase * 60}px, 0)`;
          topMetaRef.current.style.opacity = String(Math.max(0, 1 - p * 2.1));
        }
        if (bottomDockRef.current) {
          bottomDockRef.current.style.transform = `translate3d(${splitEase * 80}px, ${splitEase * 60}px, 0)`;
          bottomDockRef.current.style.opacity = String(Math.max(0, 1 - p * 2.1));
        }
        if (hintRef.current) {
          hintRef.current.style.opacity = String(Math.max(0, 1 - p * 4.0));
        }

        // 4. White Circular Portal bursts open from the center -> morphs straight into #work (#FFFFFF)!
        const portalT = Math.max(0, Math.min(1, (p - 0.34) / 0.62));
        const portalEase = portalT * portalT * (3 - 2 * portalT);
        const radiusPct = portalEase * 125;

        if (portalWhiteRef.current) {
          portalWhiteRef.current.style.clipPath = `circle(${radiusPct}% at 50% 50%)`;
          portalWhiteRef.current.style.opacity = portalT > 0.005 ? '1' : '0';
        }

        // Expanding razor vermilion ring hugging the edge of the opening portal!
        if (portalRingRef.current) {
          const ringScale = portalEase * 2.6;
          portalRingRef.current.style.transform = `translate(-50%, -50%) scale(${ringScale})`;
          portalRingRef.current.style.opacity =
            portalT > 0.02 && portalT < 0.92
              ? String(Math.sin(portalT * Math.PI) * 0.95)
              : '0';
        }
      },
    });

    return () => st.kill();
  }, []);

  // Gentle 3D depth parallax when moving mouse across Hero
  const onHeroMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!parallaxRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    parallaxRef.current.style.transform = `translate3d(${nx * -18}px, ${ny * -12}px, 0)`;
  };

  const onHeroMouseLeave = () => {
    if (parallaxRef.current) {
      parallaxRef.current.style.transform = 'translate3d(0px, 0px, 0)';
    }
  };

  return (
    <section
      id="hero"
      data-theme="dark"
      ref={outerRef}
      className="relative z-10 h-[185vh] w-full bg-[#050507] text-[#FAF8F4]"
    >
      {/* Subtle architectural edge viewport markers */}
      <div className="pointer-events-none hidden lg:flex fixed left-3 top-1/2 -translate-y-1/2 z-30 items-center gap-1.5 font-mono text-[10px] text-white/35 mix-blend-difference">
        <span className="h-2 w-2 rounded-full bg-white/80" />
        <span>©</span>
      </div>
      <div className="pointer-events-none hidden lg:block xl:hidden fixed right-3 top-1/2 -translate-y-1/2 z-30 font-mono text-[10px] tracking-[0.18em] text-white/40 mix-blend-difference">
        26
      </div>

      {/* Sticky full-viewport stage — stays LOCKED while the exit sequence plays! */}
      <div
        ref={stageRef}
        onMouseMove={onHeroMouseMove}
        onMouseLeave={onHeroMouseLeave}
        className="sticky top-0 h-[100svh] w-full overflow-hidden flex flex-col justify-between pt-20 pb-8 px-4 sm:px-7 md:px-10"
      >
        {/* TOP ROW — Role tags left + GIANT SHUBHAM anchored top-right */}
        <div className="relative z-20 flex flex-col md:flex-row md:items-start justify-between gap-6 pt-6 md:pt-8">
          <div ref={topMetaRef} className="hero-chip space-y-3 max-w-xs will-change-transform">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/14 bg-white/[0.04] px-3 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.2em] text-[#FAF8F4]/85">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#FF4D29] opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#FF4D29]" />
              </span>
              <span>{PROFILE.availability}</span>
            </div>
            <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#ABA69E] leading-[1.6]">
              3D Web Experiences · Autonomous AI Agents &amp; Automation · Cinema Video Editing
            </p>
          </div>

          <h1 className="sr-only">Shubham Chaurasiya — 3D Web, AI Agents & Visual Direction</h1>
          <div className="md:text-right select-none">
            <span
              ref={topWordRef}
              aria-hidden="true"
              className="hero-mega block font-poster uppercase text-[clamp(4.4rem,13.6vw,13.2rem)] leading-[0.84] text-[#FAF8F4] will-change-transform"
            >
              {PROFILE.firstName}
            </span>
          </div>
        </div>

        {/* CENTER — Continuous DIAGONAL overlapping card cascade with scroll zoom + mouse parallax */}
        <div
          ref={cascadeWrapRef}
          className="diagonal-marquee-wrap absolute left-1/2 top-[53%] z-10 w-[160vw] py-6 cursor-pointer will-change-transform"
          style={{ transform: 'translate3d(-50%, -50%, 0) rotate(-9deg) scale(1)' }}
          onClick={() => onScrollTo('#work')}
          onMouseEnter={() => cursorBus.set({ label: 'SWIPE', mode: 'label' })}
          onMouseLeave={() => cursorBus.reset()}
        >
          <div
            ref={parallaxRef}
            className="transition-transform duration-500 ease-out will-change-transform"
          >
            <div className="diagonal-marquee-track items-center">
              {[...CASCADE_CARDS, ...CASCADE_CARDS, ...CASCADE_CARDS, ...CASCADE_CARDS].map((card, i) => (
                <div
                  key={`${card.label}-${i}`}
                  className="no-invert group relative shrink-0 w-[195px] h-[195px] sm:w-[235px] sm:h-[235px] lg:w-[268px] lg:h-[268px] -mr-5 sm:-mr-6 rounded-[26px] overflow-hidden border border-white/15 bg-[#101016] shadow-[0_30px_70px_-20px_rgba(0,0,0,0.85)] transition-transform duration-500 hover:z-30 hover:scale-105 hover:-translate-y-2"
                  style={{
                    transform: `translateY(${i % 2 === 0 ? '-14px' : '16px'})`,
                  }}
                >
                  <img
                    src={card.img}
                    alt={`${card.label} — ${card.tag}`}
                    className="w-full h-full object-cover"
                    loading={i < 6 ? 'eager' : 'lazy'}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent opacity-80 group-hover:opacity-100 transition-opacity" />
                  <div className="absolute bottom-3.5 left-4 right-4 flex items-center justify-between">
                    <span className="font-display text-sm font-semibold text-white">
                      {card.label}
                    </span>
                    <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#FF4D29] bg-black/60 backdrop-blur-sm px-2 py-0.5 rounded-full">
                      {card.tag}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Subtle top/bottom fade to preserve headline legibility */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-44 bg-gradient-to-b from-[#050507] via-[#050507]/70 to-transparent z-[15]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-52 bg-gradient-to-t from-[#050507] via-[#050507]/75 to-transparent z-[15]"
        />

        {/* BOTTOM ROW — GIANT CHAURASIYA bottom-left + floating bookmark dock bottom-right */}
        <div className="relative z-20 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="select-none">
            <span
              ref={bottomWordRef}
              aria-hidden="true"
              className="hero-mega block font-poster uppercase text-[clamp(3.8rem,12.2vw,12rem)] leading-[0.84] text-[#FAF8F4] will-change-transform"
            >
              {PROFILE.lastName}
              <span className="text-[#FF4D29]">.</span>
            </span>
          </div>

          <div
            ref={bottomDockRef}
            className="hero-chip flex flex-wrap md:flex-col items-stretch gap-2.5 md:w-[270px] will-change-transform"
          >
            <Magnetic strength={0.22} className="w-full">
              <button
                type="button"
                onClick={() => onScrollTo('#work')}
                onMouseEnter={() => cursorBus.set({ label: 'GO', mode: 'label' })}
                onMouseLeave={() => cursorBus.reset()}
                className="w-full flex items-center justify-between gap-4 rounded-2xl bg-[#111116]/90 backdrop-blur-xl border border-white/14 px-4 py-3 text-left transition-all duration-300 hover:border-[#FF4D29] hover:bg-[#16161D]"
              >
                <div>
                  <span className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.18em] text-[#FF4D29]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#FF4D29]" />
                    Interactive Demo
                  </span>
                  <span className="block font-display text-[15px] font-medium text-[#FAF8F4] mt-0.5">
                    RGB Side-Swipe Work
                  </span>
                </div>
                <ArrowDownRight className="w-4 h-4 text-[#FAF8F4]/70" />
              </button>
            </Magnetic>

            <Magnetic strength={0.24} className="w-full">
              <button
                type="button"
                onClick={onOpenContact}
                onMouseEnter={() => cursorBus.set({ label: '', mode: 'pointer' })}
                onMouseLeave={() => cursorBus.reset()}
                className="w-full flex items-center justify-between gap-4 rounded-2xl bg-[#FAF8F4] text-[#050507] px-4 py-3 text-left transition-all duration-300 hover:bg-[#FF4D29]"
              >
                <div>
                  <span className="block font-mono text-[9px] uppercase tracking-[0.18em] text-black/55">
                    Available Now
                  </span>
                  <span className="block font-display text-[15px] font-semibold">
                    Start a Project
                  </span>
                </div>
                <span className="font-mono text-xs font-medium">↗</span>
              </button>
            </Magnetic>
          </div>
        </div>

        {/* Tiny scroll prompt fading away the moment scrolling begins */}
        <div
          ref={hintRef}
          className="pointer-events-none hidden md:flex absolute bottom-3 left-1/2 -translate-x-1/2 z-20 items-center gap-2 font-mono text-[9px] uppercase tracking-[0.24em] text-white/45 transition-opacity duration-200"
        >
          <span className="h-1 w-1 rounded-full bg-[#FF4D29] animate-ping" />
          <span>Scroll to launch portal</span>
        </div>

        {/* SHOWSTOPPER WHITE CIRCULAR PORTAL BURST -> morphs seamlessly into #work (#FFFFFF)! */}
        <div
          ref={portalWhiteRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-30 bg-[#FFFFFF] will-change-[clip-path]"
          style={{ clipPath: 'circle(0% at 50% 50%)', opacity: 0 }}
        />

        {/* Glowing vermilion expanding iris rim hugging the portal burst */}
        <div
          ref={portalRingRef}
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 z-[31] w-[62vmax] h-[62vmax] rounded-full border-[3px] border-[#FF4D29] shadow-[0_0_90px_rgba(255,77,41,0.55),inset_0_0_60px_rgba(255,77,41,0.35)] will-change-transform"
          style={{ transform: 'translate(-50%, -50%) scale(0)', opacity: 0 }}
        />
      </div>
    </section>
  );
}
