import { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Plus, Minus } from 'lucide-react';
import { CAPABILITIES } from '../data/portfolio';
import { cursorBus } from '../lib/scrollState';

gsap.registerPlugin(ScrollTrigger);

export function Capabilities() {
  const [openIndex, setOpenIndex] = useState<string>('01');
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.cap-row',
        { y: 40, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.75,
          stagger: 0.12,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 78%',
          },
        }
      );
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section
      id="capabilities"
      data-theme="light"
      ref={sectionRef}
      className="relative z-20 bg-[#F4F2EC] text-[#0A0A0D] pb-28 md:pb-40 px-5 md:px-10"
    >
      <div className="max-w-[1680px] mx-auto">
        <div className="border-t border-[#0A0A0D]/15 pt-7 mb-12 flex flex-wrap items-center justify-between gap-4 font-mono text-[11px] uppercase tracking-[0.2em] text-[#0A0A0D]/60">
          <span>02 / Capabilities</span>
          <span>Three disciplines · One cohesive system</span>
        </div>

        <div className="divide-y divide-[#0A0A0D]/15 border-t border-b border-[#0A0A0D]/15">
          {CAPABILITIES.map((cap) => {
            const isOpen = openIndex === cap.index;
            return (
              <div
                key={cap.index}
                className={`cap-row group transition-colors duration-300 ${
                  isOpen ? 'bg-[#EBE7DD]/80 px-4 md:px-7' : 'hover:bg-[#ECE8DF]/45 px-2 md:px-4'
                }`}
                onMouseEnter={() =>
                  cursorBus.set({ label: isOpen ? 'LESS' : 'OPEN', mode: 'label' })
                }
                onMouseLeave={() => cursorBus.reset()}
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? '' : cap.index)}
                  className="w-full py-8 md:py-11 text-left grid grid-cols-12 gap-4 items-center"
                >
                  <span className="col-span-2 md:col-span-1 font-mono text-xs tracking-[0.18em] font-medium text-[#FF4D29]">
                    {cap.index}
                  </span>

                  <div className="col-span-8 md:col-span-7">
                    <h3 className="font-display font-medium text-[clamp(1.75rem,4vw,3.7rem)] leading-[1.01] tracking-[-0.035em] text-[#0A0A0D] transition-transform duration-500 group-hover:translate-x-2">
                      {cap.title}{' '}
                      <span className="font-serif italic font-normal text-[#FF4D29]">
                        {cap.italicWord}
                      </span>
                    </h3>
                    <p className="mt-2 font-mono text-[10px] md:text-[11px] uppercase tracking-[0.15em] text-[#0A0A0D]/55">
                      {cap.tagline}
                    </p>
                  </div>

                  <div className="hidden md:flex md:col-span-3 justify-end">
                    <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#0A0A0D]/65 font-medium">
                      {cap.metric}
                    </span>
                  </div>

                  <div className="col-span-2 md:col-span-1 flex justify-end">
                    <span
                      className={`inline-flex h-11 w-11 items-center justify-center rounded-full border transition-all duration-300 ${
                        isOpen
                          ? 'border-[#FF4D29] bg-[#FF4D29] text-[#050507]'
                          : 'border-[#0A0A0D]/25 text-[#0A0A0D] group-hover:border-[#0A0A0D]'
                      }`}
                    >
                      {isOpen ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                    </span>
                  </div>
                </button>

                <div
                  className={`overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    isOpen ? 'max-h-[420px] opacity-100 pb-10' : 'max-h-0 opacity-0'
                  }`}
                >
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pt-2">
                    <div className="hidden md:block md:col-span-1" />
                    <p className="md:col-span-6 text-[15px] md:text-[16px] leading-[1.68] text-[#0A0A0D]/75">
                      {cap.description}
                    </p>
                    <div className="md:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-3 content-start">
                      {cap.deliverables.map((item) => (
                        <div
                          key={item}
                          className="flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.12em] text-[#0A0A0D]"
                        >
                          <span className="h-1.5 w-1.5 rounded-full bg-[#FF4D29] shrink-0" />
                          <span>{item}</span>
                        </div>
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
