import { useEffect, useState } from 'react';
import { scrollState } from '../lib/scrollState';

const PRELOADER_KEY = 'shubham_preloader_seen';

export function Preloader({ onDone }: { onDone: () => void }) {
  const shouldSkip = () => {
    try {
      return typeof window !== 'undefined' && window.sessionStorage.getItem(PRELOADER_KEY) === '1';
    } catch {
      return false;
    }
  };

  const [count, setCount] = useState(0);
  const [lifting, setLifting] = useState(false);
  const [hidden, setHidden] = useState(() => shouldSkip());

  useEffect(() => {
    if (hidden) {
      scrollState.ready = true;
      onDone();
      return;
    }

    const start = performance.now();
    const duration = 980;
    let raf = 0;

    const frame = (now: number) => {
      const t = Math.min((now - start) / duration, 1);
      // Fast start, crisp architectural ease-out settle
      const eased = 1 - Math.pow(1 - t, 3);
      setCount(Math.round(eased * 100));

      if (t < 1) {
        raf = requestAnimationFrame(frame);
      } else {
        try {
          window.sessionStorage.setItem(PRELOADER_KEY, '1');
        } catch {
          // ignore storage restrictions
        }
        setTimeout(() => {
          setLifting(true);
          scrollState.ready = true;
          onDone();
          setTimeout(() => setHidden(true), 820);
        }, 140);
      }
    };

    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [hidden, onDone]);

  if (hidden) return null;

  return (
    <div
      className={`fixed inset-0 z-[200] flex flex-col justify-between bg-[#080809] px-6 md:px-12 py-8 transition-transform duration-[800ms] ease-[cubic-bezier(0.76,0,0.24,1)] ${
        lifting ? '-translate-y-full' : 'translate-y-0'
      }`}
      aria-hidden={lifting}
    >
      <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.2em] text-[#9A958C]">
        <span>SHUBHAM CHAURASIYA®</span>
        <span>PORTFOLIO / 2026</span>
      </div>

      <div className="flex items-end justify-between gap-6">
        <div className="space-y-3 max-w-sm">
          <div className="h-[1px] w-44 md:w-64 bg-[#F2EFE9]/15 overflow-hidden">
            <div
              className="h-full bg-[#FF4D29] transition-all duration-75 ease-out"
              style={{ width: `${count}%` }}
            />
          </div>
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#66625B]">
            Initializing WebGL · Scroll Engine · Agent Stack
          </p>
        </div>

        <div className="font-display font-medium text-[clamp(4rem,13vw,10rem)] leading-none tracking-[-0.05em] text-[#F2EFE9] tabular-nums">
          {String(count).padStart(2, '0')}
        </div>
      </div>
    </div>
  );
}
