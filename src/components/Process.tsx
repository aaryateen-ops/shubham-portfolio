import { useState, MouseEvent } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { PROCESS_STEPS } from '../data/portfolio';
import { cursorBus } from '../lib/scrollState';

const STEP_DELIVERABLES: Record<string, string[]> = {
  '01': ['Creative Brief', 'Competitor Audit', 'Scroll Storyboard'],
  '02': ['Interactive 3D Hero', 'Type & Motion System', 'Live Preview Link'],
  '03': ['React + WebGL Build', 'AI Agent & MCP Wiring', '4K Video Cuts'],
  '04': ['60fps Perf Pass', 'Mobile Polish', 'Clean Code Handover'],
};

/**
 * 07 / Interactive Kinetic Expanding Process Bands:
 * Replaces old 4 static boxes with full-width Vyashin-inspired kinetic rows!
 * Hovering or clicking any step expands it smoothly, fills a glowing cursor-reactive
 * spotlight band, and slides a giant numeral across!
 */
export function Process() {
  const [active, setActive] = useState<string>('01');
  const [spotX, setSpotX] = useState<number>(50);

  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setSpotX(((e.clientX - rect.left) / rect.width) * 100);
  };

  return (
    <section
      id="process"
      data-theme="dark"
      className="relative z-20 py-28 md:py-36 px-5 md:px-10 bg-[#07070B] text-[#FAF8F4] rounded-t-[36px] md:rounded-t-[52px] -mt-[38px] md:-mt-[54px] shadow-[0_-30px_90px_rgba(0,0,0,0.45)]"
    >
      <div className="max-w-[1680px] mx-auto">
        <div className="border-t border-white/12 pt-7 mb-14 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="font-mono text-[10.5px] uppercase tracking-[0.2em] text-[#ABA69E] block mb-3">
              07 / How We Build
            </span>
            <h2 className="font-poster uppercase text-[clamp(3rem,7.2vw,6.4rem)] leading-[0.88] text-[#FAF8F4]">
              FROM IDEA TO{' '}
              <span className="font-serif italic font-normal lowercase text-[#FF4D29] text-[0.78em]">
                launch.
              </span>
            </h2>
          </div>
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#8E8981]">
            Hover any phase to expand
          </span>
        </div>

        <div className="border-t border-white/12 divide-y divide-white/12">
          {PROCESS_STEPS.map((item) => {
            const isOpen = active === item.step;
            return (
              <div
                key={item.step}
                onMouseEnter={() => {
                  setActive(item.step);
                  cursorBus.set({ label: item.step, mode: 'label' });
                }}
                onMouseLeave={() => cursorBus.reset()}
                onMouseMove={onMove}
                onClick={() => setActive(item.step)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setActive(item.step);
                  }
                }}
                className={`relative overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] px-4 md:px-8 cursor-pointer ${
                  isOpen ? 'py-10 md:py-14 bg-[#101017]' : 'py-7 md:py-9 hover:bg-white/[0.02]'
                }`}
              >
                {/* Mouse-tracking vermilion energy glow bar */}
                {isOpen && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 transition-opacity duration-300"
                    style={{
                      background: `radial-gradient(520px circle at ${spotX}% 50%, rgba(255,77,41,0.16), transparent 65%)`,
                    }}
                  />
                )}
                {/* Expanding vermilion bottom progress line */}
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute bottom-0 left-0 h-[2px] bg-[#FF4D29] transition-all duration-700 ease-out ${
                    isOpen ? 'w-full' : 'w-0'
                  }`}
                />

                <div className="relative z-10 grid grid-cols-12 gap-4 items-center">
                  <div className="col-span-3 sm:col-span-2">
                    <span
                      className={`font-poster transition-all duration-500 block leading-none ${
                        isOpen
                          ? 'text-5xl sm:text-7xl text-[#FF4D29] translate-x-2'
                          : 'text-3xl sm:text-4xl text-white/25'
                      }`}
                    >
                      {item.step}
                    </span>
                  </div>

                  <div className="col-span-7 sm:col-span-6">
                    <h3
                      className={`font-display font-semibold tracking-[-0.03em] transition-all duration-500 ${
                        isOpen
                          ? 'text-2xl sm:text-4xl md:text-5xl text-[#FAF8F4]'
                          : 'text-xl sm:text-3xl text-white/60'
                      }`}
                    >
                      {item.title}
                    </h3>
                  </div>

                  <div className="col-span-2 sm:col-span-4 flex items-center justify-end gap-4">
                    <span className="hidden sm:inline font-mono text-[10.5px] uppercase tracking-[0.18em] text-[#ABA69E]">
                      {item.duration}
                    </span>
                    <ArrowUpRight
                      className={`w-5 h-5 transition-transform duration-500 ${
                        isOpen ? 'text-[#FF4D29] rotate-45' : 'text-white/30'
                      }`}
                    />
                  </div>
                </div>

                <div
                  className={`relative z-10 overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    isOpen ? 'max-h-[260px] opacity-100 mt-7' : 'max-h-0 opacity-0 mt-0'
                  }`}
                >
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-end">
                    <div className="hidden sm:block sm:col-span-2" />
                    <p className="sm:col-span-6 text-[15px] md:text-[16px] leading-[1.68] text-[#C4BFB7]">
                      {item.body}
                    </p>
                    <div className="sm:col-span-4 flex flex-wrap sm:justify-end gap-2">
                      {(STEP_DELIVERABLES[item.step] ?? []).map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full border border-[#FF4D29]/40 bg-[#FF4D29]/10 px-3.5 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-[#FAF8F4]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
