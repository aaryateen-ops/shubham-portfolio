import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { TOOLS } from '../data/portfolio';
import { BrandLogo } from './BrandLogo';
import { cursorBus } from '../lib/scrollState';
import { microSound } from '../lib/sound';

gsap.registerPlugin(ScrollTrigger);

/**
 * Eased dwell-and-whip curve: holds each brand centered for ~60% of its scroll
 * slice, then briskly slides to the next brand so it never feels stranded halfway!
 */
function magneticStep(val: number) {
  const i = Math.floor(val);
  const f = val - i;
  // Dead-zone dwell around 0 and 1, crisp S-curve whip in the middle [0.28..0.72]
  const t = Math.min(1, Math.max(0, (f - 0.28) / 0.44));
  const eased = t * t * (3 - 2 * t);
  return i + eased;
}

/**
 * SIGNATURE ADAM PERLIS EFFECT #2 —
 * Scroll-driven Giant Curved Rotary Tick-Mark Dial with a fixed 12-o'clock chrome pin
 * + Horizontal Sliding Lens-Warped Viewport featuring all 8 Flagship AI Agents & Harnesses!
 */
export function RotaryAIDial() {
  const outerRef = useRef<HTMLElement>(null);
  const wheelRef = useRef<SVGGElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [warpIntensity, setWarpIntensity] = useState(0);
  const [dialDeg, setDialDeg] = useState(0);

  const items = TOOLS.filter((t) => t.featured); // 8 unique flagship AI agents & harnesses
  const count = items.length;
  const angleStep = 17; // clean radial spacing so names never collide with corner pills
  const totalSpan = (count - 1) * angleStep;

  useEffect(() => {
    const outer = outerRef.current;
    if (!outer) return;

    const st = ScrollTrigger.create({
      trigger: outer,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 0.4,
      onUpdate: (self) => {
        const p = self.progress;
        const stepped = magneticStep(p * (count - 1));
        const deg = -stepped * angleStep;
        setDialDeg(deg);

        if (wheelRef.current) {
          wheelRef.current.style.transform = `rotate(${deg}deg)`;
        }
        if (trackRef.current) {
          trackRef.current.style.transform = `translate3d(${-stepped * 100}%, 0, 0)`;
        }

        const nearest = Math.round(stepped);
        const clamped = Math.min(count - 1, Math.max(0, nearest));
        setActiveIdx((prev) => {
          if (prev !== clamped) microSound.playTick(540);
          return clamped;
        });

        // Peak iridescent liquid edge warp right during the horizontal whip!
        const frac = stepped - Math.floor(stepped);
        setWarpIntensity(Math.sin(frac * Math.PI));
      },
    });

    return () => st.kill();
  }, [count, angleStep, totalSpan]);

  const jumpTo = (targetIdx: number) => {
    const outer = outerRef.current;
    if (!outer) return;
    const clamped = Math.min(count - 1, Math.max(0, targetIdx));
    const ratio = clamped / (count - 1);
    const top = outer.offsetTop;
    const scrollable = Math.max(1, outer.offsetHeight - window.innerHeight);
    window.scrollTo({
      top: top + scrollable * ratio,
      behavior: 'smooth',
    });
  };

  const activeTool = items[activeIdx];
  const ticks = Array.from({ length: 120 }, (_, i) => (i - 60) * 2.0);

  return (
    <section
      id="dial"
      data-theme="light"
      ref={outerRef}
      className="relative z-20 h-[320vh] bg-[#F5F4EF] text-[#0A0A0D]"
    >
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden flex flex-col justify-between pt-24 pb-8 px-4 sm:px-8">
        {/* Top chapter bar — safely BELOW floating pill dock */}
        <div className="relative z-30 max-w-[1680px] w-full mx-auto flex flex-wrap items-center justify-between gap-4 font-mono text-[10.5px] uppercase tracking-[0.2em] text-black/55">
          <span className="inline-flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-[#FF4D29]" />
            02 / Flagship AI Rotary Dial
          </span>
          <span className="text-black/45">Keep scrolling to spin the wheel</span>
        </div>

        {/* GIANT CURVED ROTARY ARC — positioned cleanly INSIDE viewport */}
        <div className="relative flex-1 flex flex-col items-center justify-end pb-4 sm:pb-6 w-full max-w-[1440px] mx-auto">
          {/* Arc Wheel + Fixed 12-o'clock Chrome Needle Pin */}
          <div className="pointer-events-none absolute top-[6px] sm:top-[10px] left-1/2 -translate-x-1/2 w-[1320px] h-[660px] flex items-start justify-center">
            {/* Fixed 12-o'clock chrome needle pin sitting visibly inside frame */}
            <div className="absolute top-[22px] left-1/2 -translate-x-1/2 z-20 flex flex-col items-center">
              <span className="h-3.5 w-3.5 rounded-full bg-[radial-gradient(circle_at_35%_30%,#FFFFFF,#6E727D_55%,#141418)] shadow-md ring-2 ring-white" />
              <span className="w-[2px] h-7 bg-gradient-to-b from-[#0A0A0D] to-[#FF4D29]" />
            </div>

            <svg
              viewBox="0 0 1320 1320"
              className="w-[1320px] h-[1320px] overflow-visible"
              aria-hidden="true"
            >
              <g
                ref={wheelRef}
                style={{
                  transformOrigin: '660px 660px',
                }}
              >
                <circle
                  cx="660"
                  cy="660"
                  r="605"
                  fill="none"
                  stroke="rgba(10,10,13,0.14)"
                  strokeWidth="1.5"
                />
                <circle
                  cx="660"
                  cy="660"
                  r="575"
                  fill="none"
                  stroke="rgba(10,10,13,0.06)"
                  strokeWidth="1"
                />

                {ticks.map((deg, idx) => {
                  const isMajor = idx % 8 === 0;
                  const rad = ((deg - 90) * Math.PI) / 180;
                  const r1 = 603;
                  const r2 = isMajor ? 577 : 590;
                  return (
                    <line
                      key={idx}
                      x1={660 + Math.cos(rad) * r1}
                      y1={660 + Math.sin(rad) * r1}
                      x2={660 + Math.cos(rad) * r2}
                      y2={660 + Math.sin(rad) * r2}
                      stroke={isMajor ? 'rgba(10,10,13,0.46)' : 'rgba(10,10,13,0.18)'}
                      strokeWidth={isMajor ? 1.8 : 1}
                    />
                  );
                })}

                {items.map((tool, i) => {
                  const deg = i * angleStep;
                  const relAngle = Math.abs(deg + dialDeg);
                  // Fade labels cleanly past ±34° so sides never collide with viewport edges
                  const labelOpacity = Math.max(0, 1 - Math.max(0, relAngle - 16) / 28);
                  const rad = ((deg - 90) * Math.PI) / 180;
                  const tx = 660 + Math.cos(rad) * 545;
                  const ty = 660 + Math.sin(rad) * 545;
                  const isActive = i === activeIdx;
                  return (
                    <g
                      key={tool.id}
                      transform={`translate(${tx}, ${ty}) rotate(${deg})`}
                      style={{
                        cursor: 'pointer',
                        pointerEvents: labelOpacity > 0.1 ? 'auto' : 'none',
                        opacity: labelOpacity,
                      }}
                      onClick={() => jumpTo(i)}
                    >
                      <text
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fill={isActive ? '#0A0A0D' : 'rgba(10,10,13,0.42)'}
                        fontFamily="'Inter Tight', sans-serif"
                        fontWeight={isActive ? '700' : '500'}
                        fontSize={isActive ? '19' : '14.5'}
                      >
                        {tool.name}
                      </text>
                    </g>
                  );
                })}
              </g>
            </svg>
          </div>

          {/* CENTER — Horizontal Sliding Lens-Warped Viewport */}
          <div className="relative z-10 w-full max-w-[920px] mt-auto">
            <div className="mb-3.5 flex items-center justify-center gap-3">
              <span
                className="flex h-8 w-8 items-center justify-center rounded-full border border-black/12 bg-white shadow-sm"
                style={{ boxShadow: `0 0 18px -6px ${activeTool.brandColor}` }}
              >
                <BrandLogo
                  logoKey={activeTool.logoKey}
                  brandColor={activeTool.brandColor}
                  size={17}
                />
              </span>
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-black/65">
                <span className="text-[#0A0A0D] font-semibold">
                  {String(activeIdx + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
                </span>{' '}
                — {activeTool.role}
              </p>
            </div>

            <div
              className="no-invert relative h-[270px] sm:h-[320px] md:h-[350px] w-full overflow-hidden rounded-[34px] bg-[#07070B] border border-black/15 shadow-[0_38px_90px_-30px_rgba(10,10,13,0.45)]"
              onMouseEnter={() => cursorBus.set({ label: 'SPIN', mode: 'label' })}
              onMouseLeave={() => cursorBus.reset()}
            >
              <div ref={trackRef} className="flex h-full w-full will-change-transform">
                {items.map((tool, idx) => (
                  <div
                    key={tool.id}
                    className="relative shrink-0 w-full h-full flex flex-col items-center justify-center text-center px-8 sm:px-14 md:px-20 overflow-hidden"
                  >
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 opacity-35"
                      style={{
                        background: `radial-gradient(58% 68% at 50% 45%, ${tool.brandColor}, transparent 70%)`,
                      }}
                    />

                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-5 right-7 font-poster text-6xl sm:text-8xl text-white/[0.06] select-none"
                    >
                      0{idx + 1}
                    </span>

                    <div className="relative z-10 flex flex-col items-center">
                      <div
                        className="mb-4 flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-2xl bg-[#0D0D13] border border-white/15"
                        style={{ boxShadow: `0 0 46px -8px ${tool.brandColor}` }}
                      >
                        <BrandLogo
                          logoKey={tool.logoKey}
                          brandColor={tool.brandColor}
                          size={40}
                        />
                      </div>

                      <div className="inline-flex items-center gap-2 mb-1.5">
                        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/55">
                          {tool.vendor}
                        </span>
                        {tool.badge && (
                          <span
                            className="rounded-full border px-2 py-0.5 font-mono text-[8.5px] uppercase tracking-[0.14em]"
                            style={{
                              borderColor: `${tool.brandColor}66`,
                              color: tool.brandColor,
                            }}
                          >
                            {tool.badge}
                          </span>
                        )}
                      </div>

                      <h3 className="font-display text-3xl sm:text-5xl font-semibold tracking-[-0.035em] text-[#FAF8F4]">
                        {tool.name}
                      </h3>

                      <p className="mt-2.5 text-[13.5px] sm:text-[15px] leading-[1.55] text-[#C4BFB7] max-w-[50ch]">
                        {tool.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Liquid cyan / iridescent fish-eye lens flare edges */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 w-24 sm:w-36"
                style={{
                  opacity: 0.35 + warpIntensity * 0.65,
                  background: `radial-gradient(120% 62% at -10% 50%, rgba(18,220,255,0.9) 0%, rgba(77,107,254,0.45) 38%, transparent 72%)`,
                  filter: `blur(${4 + warpIntensity * 7}px)`,
                }}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 right-0 w-24 sm:w-36"
                style={{
                  opacity: 0.35 + warpIntensity * 0.65,
                  background: `radial-gradient(120% 62% at 110% 50%, ${activeTool.brandColor} 0%, rgba(18,220,255,0.45) 38%, transparent 72%)`,
                  filter: `blur(${4 + warpIntensity * 7}px)`,
                }}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-[34px] ring-1 ring-inset ring-white/20"
              />
            </div>

            {/* Bottom Dial Controls */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 px-1">
              <button
                type="button"
                onClick={() => jumpTo(activeIdx - 1)}
                disabled={activeIdx === 0}
                aria-label="Previous AI tool"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-black/15 bg-white text-[#0A0A0D] disabled:opacity-30 hover:bg-[#0A0A0D] hover:text-white transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>

              <div className="flex flex-wrap items-center justify-center gap-1">
                {items.map((tool, i) => (
                  <button
                    key={tool.id}
                    type="button"
                    onClick={() => jumpTo(i)}
                    className={`rounded-full px-3 py-1 font-mono text-[9.5px] uppercase tracking-[0.14em] transition-all ${
                      i === activeIdx
                        ? 'bg-[#0A0A0D] text-white'
                        : 'text-black/45 hover:text-[#0A0A0D] hover:bg-black/5'
                    }`}
                  >
                    {tool.name.split(' ')[0]}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => jumpTo(activeIdx + 1)}
                disabled={activeIdx === count - 1}
                aria-label="Next AI tool"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-black/15 bg-white text-[#0A0A0D] disabled:opacity-30 hover:bg-[#0A0A0D] hover:text-white transition-colors"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
