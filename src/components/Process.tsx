import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight } from 'lucide-react';
import { PROCESS_STEPS } from '../data/portfolio';
import { cursorBus } from '../lib/scrollState';

gsap.registerPlugin(ScrollTrigger);

const STEP_META: Record<
  string,
  {
    bg: string;
    text: string;
    muted: string;
    border: string;
    numColor: string;
    pillBg: string;
    pillBorder: string;
    deliverables: string[];
    tagline: string;
  }
> = {
  '01': {
    bg: 'bg-[#101016]',
    text: 'text-[#FAF8F4]',
    muted: 'text-[#B5B0A8]',
    border: 'border-white/14',
    numColor: 'text-white/[0.06]',
    pillBg: 'bg-white/[0.06]',
    pillBorder: 'border-white/15',
    deliverables: ['Creative Brief', 'Competitor Audit', 'Scroll Storyboard'],
    tagline: 'Lock the sharpest angle before writing a single line of code.',
  },
  '02': {
    bg: 'bg-[#181822]',
    text: 'text-[#FAF8F4]',
    muted: 'text-[#B5B0A8]',
    border: 'border-white/16',
    numColor: 'text-[#FF4D29]/[0.10]',
    pillBg: 'bg-[#FF4D29]/12',
    pillBorder: 'border-[#FF4D29]/35',
    deliverables: ['Interactive 3D Hero', 'Type & Motion System', 'Live Preview Link'],
    tagline: 'Feel the real rhythm, shaders, and pacing in the browser early.',
  },
  '03': {
    bg: 'bg-[#EFECE4]',
    text: 'text-[#0A0A0D]',
    muted: 'text-[#4B4741]',
    border: 'border-black/12',
    numColor: 'text-black/[0.055]',
    pillBg: 'bg-black/[0.06]',
    pillBorder: 'border-black/15',
    deliverables: ['React + WebGL Build', 'AI Agent & MCP Wiring', '4K Video Cuts'],
    tagline: 'Clean modular engineering paired with automated AI execution.',
  },
  '04': {
    bg: 'bg-[#FF4D29]',
    text: 'text-[#050507]',
    muted: 'text-[#050507]/75',
    border: 'border-black/15',
    numColor: 'text-black/[0.10]',
    pillBg: 'bg-black/10',
    pillBorder: 'border-black/20',
    deliverables: ['60fps Perf Pass', 'Mobile Polish', 'Clean Code Handover'],
    tagline: 'Tuned, tested, deployed live — and built to turn heads fast.',
  },
};

/**
 * 07 / iOS App-Switcher Sticky Card Stack:
 * Each phase card sticks like a physical iPhone app card while the next card
 * slides up over it — smoothly scaling down, tilting subtly, and receding back
 * with layered depth shadows as you scroll!
 */
export function Process() {
  const sectionRef = useRef<HTMLElement>(null);
  const stackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stack = stackRef.current;
    if (!stack) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>('.ios-stack-card');

      cards.forEach((card, i) => {
        if (i === cards.length - 1) return; // top final card stays crisp at full scale

        const inner = card.querySelector<HTMLElement>('.ios-stack-card-inner');
        const nextCard = cards[i + 1];
        if (!inner || !nextCard) return;

        // Progressive recede depth depending on how many cards stack on top
        const targetScale = 0.88 + i * 0.028;

        gsap.fromTo(
          inner,
          { scale: 1, y: 0, force3D: true },
          {
            scale: targetScale,
            y: -18,
            force3D: true,
            ease: 'none',
            scrollTrigger: {
              trigger: nextCard,
              start: 'top 88%',
              end: 'top 22%',
              scrub: 0.65,
              invalidateOnRefresh: true,
            },
          }
        );
      });
    }, stack);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="process"
      ref={sectionRef}
      data-theme="dark"
      className="relative z-20 pt-28 md:pt-36 pb-32 md:pb-44 px-5 md:px-10 bg-[#07070B] text-[#FAF8F4] rounded-t-[36px] md:rounded-t-[52px] -mt-[38px] md:-mt-[54px] shadow-[0_-30px_90px_rgba(0,0,0,0.45)]"
    >
      <div className="max-w-[1440px] mx-auto">
        <div className="border-t border-white/12 pt-7 mb-16 md:mb-20 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="font-mono text-[10.5px] uppercase tracking-[0.2em] text-[#ABA69E] block mb-3">
              07 / How We Build · Scroll to Stack
            </span>
            <h2
              data-reveal-headline
              data-velocity-skew
              className="font-poster uppercase text-[clamp(3rem,7.2vw,6.4rem)] leading-[0.88] text-[#FAF8F4]"
            >
              FROM IDEA TO{' '}
              <span className="font-serif italic font-normal lowercase text-[#FF4D29] text-[0.78em]">
                launch.
              </span>
            </h2>
          </div>
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#FF4D29]">
            iOS Sticky Deck · {PROCESS_STEPS.length} Phases ↓
          </span>
        </div>

        {/* Sticky Stacking App-Switcher Card Deck */}
        <div ref={stackRef} className="relative space-y-10 md:space-y-14 pb-10">
          {PROCESS_STEPS.map((item, idx) => {
            const meta = STEP_META[item.step] ?? STEP_META['01'];
            const topOffset = 88 + idx * 24;
            return (
              <div
                key={item.step}
                className="ios-stack-card sticky"
                style={{
                  top: `${topOffset}px`,
                  zIndex: 10 + idx,
                }}
              >
                <article
                  onMouseEnter={() => cursorBus.set({ label: item.step, mode: 'label' })}
                  onMouseLeave={() => cursorBus.reset()}
                  className={`ios-stack-card-inner relative overflow-hidden rounded-[32px] md:rounded-[44px] border ${
                    item.step === '04' ? 'no-invert ' : ''
                  }${meta.bg} ${meta.text} ${meta.border} min-h-[340px] sm:min-h-[390px] md:min-h-[430px] p-7 sm:p-10 md:p-14 flex flex-col justify-between shadow-[0_-24px_70px_-20px_rgba(0,0,0,0.65),0_32px_90px_-30px_rgba(0,0,0,0.55)] origin-top will-change-transform`}
                >
                  {/* Subtle iOS app-card top handle bar */}
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute top-3.5 left-1/2 -translate-x-1/2 h-1 w-12 rounded-full ${
                      item.step === '03' || item.step === '04'
                        ? 'bg-black/20'
                        : 'bg-white/20'
                    }`}
                  />

                  {/* Giant architectural background numeral */}
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none select-none font-poster absolute -bottom-8 -right-3 md:-bottom-12 md:right-4 text-[clamp(9rem,22vw,20rem)] leading-none ${meta.numColor}`}
                  >
                    {item.step}
                  </span>

                  {/* Top Row: Phase index + Duration pill + Arrow */}
                  <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <span
                        className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] ${meta.pillBg} ${meta.pillBorder}`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            item.step === '04' ? 'bg-[#050507]' : 'bg-[#FF4D29]'
                          }`}
                        />
                        Phase {item.step} / 04
                      </span>
                      <span className={`font-mono text-[10px] uppercase tracking-[0.18em] ${meta.muted}`}>
                        {item.duration}
                      </span>
                    </div>

                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-full border ${meta.pillBg} ${meta.pillBorder}`}
                    >
                      <ArrowUpRight className="w-4 h-4" />
                    </div>
                  </div>

                  {/* Center Title & Summary */}
                  <div className="relative z-10 max-w-3xl my-8 md:my-10">
                    <h3 className="font-poster uppercase text-[clamp(2.2rem,5.4vw,4.8rem)] leading-[0.92] tracking-[-0.02em]">
                      {item.title}
                    </h3>
                    <p className={`mt-4 text-[16px] md:text-[18px] leading-[1.6] max-w-[56ch] ${meta.muted}`}>
                      {item.body}
                    </p>
                  </div>

                  {/* Bottom Row: Tagline + Deliverables chips */}
                  <div className="relative z-10 flex flex-wrap items-end justify-between gap-5 pt-5 border-t border-current/10">
                    <p className={`font-serif italic text-[17px] md:text-[19px] max-w-[38ch] ${meta.muted}`}>
                      {meta.tagline}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {meta.deliverables.map((tag) => (
                        <span
                          key={tag}
                          className={`rounded-full border px-3.5 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.14em] ${meta.pillBg} ${meta.pillBorder}`}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </article>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
