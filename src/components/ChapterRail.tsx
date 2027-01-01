import { useEffect, useState } from 'react';
import { cursorBus } from '../lib/scrollState';

const CHAPTERS = [
  { id: '#hero', label: '00' },
  { id: '#about', label: '01' },
  { id: '#capabilities', label: '02' },
  { id: '#work', label: '03' },
  { id: '#stack', label: '04' },
  { id: '#reel', label: '05' },
  { id: '#gallery', label: '06' },
  { id: '#process', label: '07' },
  { id: '#contact', label: '08' },
];

export function ChapterRail({ onScrollTo }: { onScrollTo: (href: string) => void }) {
  const [active, setActive] = useState('#hero');

  useEffect(() => {
    const onScroll = () => {
      const mid = window.scrollY + window.innerHeight * 0.4;
      let current = '#hero';
      for (const ch of CHAPTERS) {
        const el = document.querySelector(ch.id) as HTMLElement | null;
        if (el && el.offsetTop <= mid) {
          current = ch.id;
        }
      }
      setActive(current);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <aside
      aria-label="Section index"
      className="fixed right-4 xl:right-6 top-1/2 -translate-y-1/2 z-40 hidden 2xl:flex flex-col items-end gap-2.5"
    >
      {CHAPTERS.map((ch) => {
        const isActive = active === ch.id;
        return (
          <button
            key={ch.id}
            type="button"
            onClick={() => onScrollTo(ch.id)}
            onMouseEnter={() => cursorBus.set({ label: '', mode: 'pointer' })}
            onMouseLeave={() => cursorBus.reset()}
            className="group flex items-center gap-2 py-0.5"
          >
            <span
              className={`font-mono text-[9px] tracking-[0.16em] transition-all duration-300 ${
                isActive ? 'text-[#FF4D29] opacity-100' : 'text-[#8E887E] opacity-0 group-hover:opacity-100'
              }`}
            >
              {ch.label}
            </span>
            <span
              className={`block h-[1px] transition-all duration-300 ${
                isActive
                  ? 'w-5 bg-[#FF4D29]'
                  : 'w-2 bg-[#F2EFE9]/25 group-hover:w-4 group-hover:bg-[#F2EFE9]/70'
              }`}
            />
          </button>
        );
      })}
    </aside>
  );
}
