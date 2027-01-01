import { useEffect, useRef, useState } from 'react';
import { cursorBus, CursorState } from '../lib/scrollState';

export function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const [cursor, setCursor] = useState<CursorState>({ label: '', mode: 'default' });
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(pointer: fine) and (min-width: 1024px)');
    const check = () => {
      const ok = mq.matches;
      setEnabled(ok);
      document.body.classList.toggle('custom-cursor-active', ok);
    };
    check();
    mq.addEventListener('change', check);

    const onState = (next: CursorState) => setCursor(next);
    cursorBus.listeners.add(onState);

    let mx = window.innerWidth / 2;
    let my = window.innerHeight / 2;
    let rx = mx;
    let ry = my;
    let raf = 0;

    const onMove = (e: MouseEvent) => {
      mx = e.clientX;
      my = e.clientY;
      setVisible(true);
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mx}px, ${my}px, 0) translate(-50%, -50%)`;
      }
    };
    const onLeave = () => setVisible(false);

    const tick = () => {
      rx += (mx - rx) * 0.14;
      ry += (my - ry) * 0.14;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%)`;
      }
      raf = requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    raf = requestAnimationFrame(tick);

    return () => {
      mq.removeEventListener('change', check);
      cursorBus.listeners.delete(onState);
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
      cancelAnimationFrame(raf);
      document.body.classList.remove('custom-cursor-active');
    };
  }, []);

  if (!enabled) return null;

  const isLabel = cursor.mode === 'label' && cursor.label;
  const isPointer = cursor.mode === 'pointer';

  return (
    <>
      <div
        ref={dotRef}
        className={`fixed top-0 left-0 z-[220] pointer-events-none transition-opacity duration-200 ${
          !visible || cursor.mode === 'hidden' || isLabel ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <div
          className={`rounded-full bg-[#FF4D29] transition-all duration-200 ${
            isPointer ? 'w-1.5 h-1.5' : 'w-2 h-2'
          }`}
        />
      </div>

      <div
        ref={ringRef}
        className={`fixed top-0 left-0 z-[219] pointer-events-none transition-opacity duration-200 ${
          !visible || cursor.mode === 'hidden' ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <div
          className={`flex items-center justify-center rounded-full border transition-all duration-300 ease-out ${
            isLabel
              ? 'w-20 h-20 bg-[#FF4D29] border-[#FF4D29] text-[#080809] scale-100'
              : isPointer
              ? 'w-11 h-11 border-[#F2EFE9]/70 bg-[#F2EFE9]/10 backdrop-blur-[2px]'
              : 'w-8 h-8 border-[#F2EFE9]/35 bg-transparent'
          }`}
        >
          {isLabel && (
            <span className="font-mono text-[10px] font-medium tracking-[0.16em] uppercase text-[#080809]">
              {cursor.label}
            </span>
          )}
        </div>
      </div>
    </>
  );
}
