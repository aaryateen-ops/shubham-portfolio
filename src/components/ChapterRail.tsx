import { useEffect, useRef, useState } from 'react';
import { cursorBus } from '../lib/scrollState';
import { microSound } from '../lib/sound';

const CHAPTERS = [
  { id: '#hero', num: '00', name: 'Hero' },
  { id: '#work', num: '01', name: 'Work' },
  { id: '#dial', num: '02', name: 'AI Dial' },
  { id: '#about', num: '03', name: 'Bio' },
  { id: '#stack', num: '04', name: 'Stack' },
  { id: '#reel', num: '05', name: 'Reel' },
  { id: '#gallery', num: '06', name: 'Gallery' },
  { id: '#process', num: '07', name: 'Process' },
  { id: '#contact', num: '08', name: 'Contact' },
];

/**
 * Zero-jank right-side chapter rail:
 * - Updates vertical progress bar via direct DOM ref (zero React re-renders per scroll frame!)
 * - rAF-throttled scroll checks; only triggers React state when section/theme changes.
 */
export function ChapterRail({ onScrollTo }: { onScrollTo: (href: string) => void }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [onLight, setOnLight] = useState(false);
  const [inverted, setInverted] = useState(() =>
    typeof document !== 'undefined' && document.documentElement.classList.contains('theme-invert')
  );
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const syncInvert = () => {
      setInverted(document.documentElement.classList.contains('theme-invert'));
    };
    const mo = new MutationObserver(syncInvert);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => mo.disconnect();
  }, []);

  useEffect(() => {
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const y = window.scrollY;
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const p = Math.min(1, Math.max(0, y / max));

      if (barRef.current) {
        barRef.current.style.transform = `scaleY(${p})`;
      }

      const mid = y + window.innerHeight * 0.5;
      let current = 0;
      for (let i = 0; i < CHAPTERS.length; i++) {
        const el = document.querySelector(CHAPTERS[i].id) as HTMLElement | null;
        if (el) {
          const top = el.getBoundingClientRect().top + y;
          if (top <= mid) current = i;
        }
      }
      setActiveIdx((prev) => (prev === current ? prev : current));

      const themed = document.querySelectorAll<HTMLElement>('[data-theme]');
      let activeTheme = 'dark';
      for (let i = 0; i < themed.length; i++) {
        const el = themed[i];
        const rect = el.getBoundingClientRect();
        const top = rect.top + y;
        const bottom = top + rect.height;
        if (mid >= top && mid < bottom) {
          activeTheme = el.dataset.theme ?? 'dark';
          break;
        }
      }
      const nextLight = activeTheme === 'light';
      setOnLight((prev) => (prev === nextLight ? prev : nextLight));
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(update);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    update();
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  const current = CHAPTERS[activeIdx];
  const isLight = onLight !== inverted;

  return (
    <aside
      aria-label="Section index"
      className={`fixed right-2.5 2xl:right-5 top-1/2 -translate-y-1/2 z-[75] hidden xl:flex flex-col items-end gap-2.5 select-none transition-colors duration-300 ${
        isLight ? 'text-[#0A0A0D]' : 'text-[#FAF8F4]'
      }`}
    >
      <div className="hidden 2xl:flex font-mono text-[9px] uppercase tracking-[0.2em] tabular-nums opacity-85 items-center gap-1">
        <span className="text-[#FF4D29] font-semibold">{current.num}</span>
        <span className="opacity-40">/</span>
        <span className="opacity-65">08</span>
      </div>

      <div className="relative flex flex-col items-end gap-2.5 pr-2">
        <div
          aria-hidden="true"
          className={`absolute right-0 top-0 bottom-0 w-[1px] rounded-full overflow-hidden ${
            isLight ? 'bg-black/15' : 'bg-white/20'
          }`}
        >
          <div
            ref={barRef}
            className="w-full h-full bg-[#FF4D29] origin-top will-change-transform"
            style={{ transform: 'scaleY(0)' }}
          />
        </div>

        {CHAPTERS.map((ch, idx) => {
          const isActive = idx === activeIdx;
          return (
            <button
              key={ch.id}
              type="button"
              onClick={() => {
                microSound.playClick(600);
                onScrollTo(ch.id);
              }}
              onMouseEnter={() => {
                microSound.playHover();
                cursorBus.set({ label: '', mode: 'pointer' });
              }}
              onMouseLeave={() => cursorBus.reset()}
              aria-label={`Jump to ${ch.num} ${ch.name}`}
              className="group relative flex items-center justify-end py-0.5"
            >
              <span
                className={`pointer-events-none absolute right-5 whitespace-nowrap rounded-full px-2.5 py-1 font-mono text-[8.5px] uppercase tracking-[0.16em] backdrop-blur-md border opacity-0 translate-x-1.5 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200 ${
                  isLight
                    ? 'bg-white/90 text-[#0A0A0D] border-black/10 shadow-sm'
                    : 'bg-[#0C0C10]/90 text-[#FAF8F4] border-white/15 shadow-md'
                }`}
              >
                <span className="text-[#FF4D29] mr-1">{ch.num}</span>
                {ch.name}
              </span>
              <span
                className={`block h-[1.5px] rounded-full transition-all duration-300 ${
                  isActive
                    ? 'w-3.5 2xl:w-5 bg-[#FF4D29]'
                    : isLight
                    ? 'w-1.5 2xl:w-2 bg-black/25 group-hover:w-3 group-hover:bg-black/75'
                    : 'w-1.5 2xl:w-2 bg-white/35 group-hover:w-3 group-hover:bg-white'
                }`}
              />
            </button>
          );
        })}
      </div>
    </aside>
  );
}
