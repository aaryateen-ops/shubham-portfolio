import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PROFILE } from '../data/portfolio';

gsap.registerPlugin(ScrollTrigger);

const FOCUS_ITEMS = [
  '3D WEBSITES',
  'AI AGENTS',
  'AUTOMATION',
  'VIDEO EDITING',
  'CREATIVE DIRECTION',
  'MOTION SYSTEMS',
];

/**
 * Interactive pitch-black Bio & Scroll-Illuminated Focus List:
 * Features a live mouse-reactive geometric dot-matrix field (ZERO "SC" initials!)
 * that blooms, shifts, and illuminates vermilion/ivory right under the cursor!
 */
export function Manifesto() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [activeFocus, setActiveFocus] = useState(1);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const items = gsap.utils.toArray<HTMLElement>('.focus-line');
      items.forEach((el, idx) => {
        ScrollTrigger.create({
          trigger: el,
          start: 'top 62%',
          end: 'bottom 38%',
          onEnter: () => setActiveFocus(idx),
          onEnterBack: () => setActiveFocus(idx),
        });
      });

      gsap.fromTo(
        '.bio-reveal',
        { y: 36, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.9,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.bio-block',
            start: 'top 78%',
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  // Mouse-reactive vector dot field background
  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (!section || !canvas) return;
    const ctx2d = canvas.getContext('2d');
    if (!ctx2d) return;

    const pointer = { x: -9999, y: -9999, active: false };
    let width = 0;
    let height = 0;
    let raf = 0;

    const resize = () => {
      const rect = section.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const onMove = (e: MouseEvent) => {
      const rect = section.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
    };
    const onLeave = () => {
      pointer.active = false;
    };

    section.addEventListener('mousemove', onMove);
    section.addEventListener('mouseleave', onLeave);
    window.addEventListener('resize', resize);

    const spacing = 42;
    const radius = 190;

    const render = () => {
      ctx2d.clearRect(0, 0, width, height);
      const cols = Math.ceil(width / spacing);
      const rows = Math.ceil(height / spacing);

      for (let r = 0; r <= rows; r++) {
        for (let c = 0; c <= cols; c++) {
          const bx = c * spacing;
          const by = r * spacing;
          let dx = bx - pointer.x;
          let dy = by - pointer.y;
          const dist = Math.hypot(dx, dy);

          if (pointer.active && dist < radius) {
            const k = (1 - dist / radius);
            const push = k * 20;
            const nx = dist > 0.01 ? dx / dist : 0;
            const ny = dist > 0.01 ? dy / dist : 0;
            const px = bx + nx * push;
            const py = by + ny * push;
            const size = 1.2 + k * 2.8;

            ctx2d.fillStyle =
              k > 0.42
                ? `rgba(255, 77, 41, ${0.35 + k * 0.6})`
                : `rgba(250, 248, 244, ${0.18 + k * 0.5})`;
            ctx2d.beginPath();
            ctx2d.arc(px, py, size, 0, Math.PI * 2);
            ctx2d.fill();
          } else {
            ctx2d.fillStyle = 'rgba(250, 248, 244, 0.075)';
            ctx2d.fillRect(bx - 0.8, by - 0.8, 1.6, 1.6);
          }
        }
      }
      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(raf);
      section.removeEventListener('mousemove', onMove);
      section.removeEventListener('mouseleave', onLeave);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <section
      id="about"
      data-theme="dark"
      ref={sectionRef}
      className="relative z-20 bg-[#050507] text-[#FAF8F4] py-28 md:py-40 px-5 md:px-10 overflow-hidden"
    >
      {/* Live Mouse-Reactive Dot Field Canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="invert-with-theme pointer-events-none absolute inset-0 z-0"
      />

      <div className="relative z-10 max-w-[1440px] mx-auto">
        <div className="border-t border-white/12 pt-7 mb-16 flex flex-wrap items-center justify-between gap-4 font-mono text-[10.5px] uppercase tracking-[0.2em] text-[#ABA69E]">
          <span>03 / Bio &amp; Focus</span>
          <span className="text-[#FF4D29]">Move cursor to disturb field · Scroll to illuminate</span>
        </div>

        {/* Inline Portrait Bio */}
        <div className="bio-block text-center max-w-5xl mx-auto">
          <h2
            data-reveal-headline
            data-velocity-skew
            className="bio-reveal font-display font-medium text-[clamp(2rem,5.2vw,4.8rem)] leading-[1.08] tracking-[-0.035em] text-[#FAF8F4]"
          >
            HELLO, I&apos;M{' '}
            <span className="inline-block align-middle mx-2 w-12 h-12 sm:w-16 sm:h-16 md:w-20 md:h-20 rounded-full overflow-hidden border border-white/25 bg-[#040505] -translate-y-1 transition-transform duration-500 hover:scale-125 hover:rotate-6">
              <img
                src="/images/shubham-portrait.webp"
                alt={PROFILE.fullName}
                className="w-full h-full object-cover object-[55%_42%] scale-[1.08] transition-all duration-500"
              />
            </span>{' '}
            <span className="font-serif italic font-normal text-[#FF4D29]">
              Shubham.
            </span>
          </h2>
          <p className="bio-reveal mt-6 text-[16px] sm:text-[18px] leading-[1.68] text-[#ABA69E] max-w-[60ch] mx-auto">
            Based in <span className="text-[#FAF8F4]">Varanasi, India</span> — building for brands everywhere. I combine creative engineering with modern AI agent workflows to ship{' '}
            <span className="text-[#FAF8F4]">scroll-stopping 3D websites</span>,{' '}
            <span className="text-[#FAF8F4]">autonomous AI systems</span>, and{' '}
            <span className="text-[#FAF8F4]">AI-powered cinema edits</span> that actually turn heads.
          </p>
        </div>

        {/* Scroll-illuminated centered focus stack */}
        <div className="mt-24 md:mt-32 text-center">
          <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#8E8981] mb-8">
            FOCUS &amp; EXPERTISE :
          </p>
          <div className="flex flex-col items-center gap-1 md:gap-2 select-none">
            {FOCUS_ITEMS.map((item, idx) => {
              const isActive = idx === activeFocus;
              const isNear = Math.abs(idx - activeFocus) === 1;
              return (
                <div
                  key={item}
                  onMouseEnter={() => setActiveFocus(idx)}
                  className={`focus-line font-poster uppercase text-[clamp(2.4rem,7.2vw,6.8rem)] leading-[0.94] transition-all duration-500 cursor-default ${
                    isActive
                      ? 'text-[#FAF8F4] scale-[1.04] tracking-[0.01em]'
                      : isNear
                      ? 'text-white/30'
                      : 'text-white/12'
                  }`}
                >
                  {item}
                  {isActive && (
                    <span className="text-[#FF4D29] ml-2 inline-block align-baseline text-[0.4em]">
                      ●
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Compact high-contrast stats row */}
        <div className="mt-24 grid grid-cols-2 lg:grid-cols-4 border-t border-b border-white/12 bg-[#050507]/60 backdrop-blur-sm">
          {PROFILE.stats.map((stat, idx) => (
            <div
              key={stat.label}
              className={`group py-8 md:py-10 px-4 md:px-6 text-center transition-colors duration-300 hover:bg-white/[0.04] ${
                idx % 2 === 1 ? 'border-l border-white/12' : ''
              } ${
                idx >= 2
                  ? 'border-t border-white/12 lg:border-t-0 lg:border-l'
                  : ''
              }`}
            >
              <div className="font-display font-semibold text-[clamp(2.2rem,4vw,3.6rem)] leading-none tracking-[-0.04em] text-[#FAF8F4] group-hover:text-[#FF4D29] transition-colors tabular-nums">
                {stat.value}
              </div>
              <div className="mt-2.5 font-mono text-[10px] uppercase tracking-[0.18em] text-[#ABA69E]">
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
