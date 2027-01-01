import { TOOLS } from '../data/portfolio';
import { BrandLogo } from './BrandLogo';
import { cursorBus } from '../lib/scrollState';

/**
 * Crisp Daylight Ivory strip right after the Hero Portal opens —
 * immediately showcases all 8 unique flagship AI agents & harnesses!
 */
export function BrandStrip({ onScrollToStack }: { onScrollToStack: () => void }) {
  const headlineBrands = TOOLS.filter((t) => t.featured);

  return (
    <section
      data-theme="light"
      aria-label="Core AI Agents and Harnesses"
      className="relative z-20 bg-[#F4F2EC] border-b border-[#0A0A0D]/12 text-[#0A0A0D]"
    >
      <div className="mx-auto max-w-[1680px] px-5 md:px-10 py-5 md:py-6">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div className="shrink-0 flex items-center gap-2.5">
            <span className="h-2 w-2 rounded-full bg-[#FF4D29]" />
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#0A0A0D]/60 whitespace-nowrap font-medium">
              Core AI Arsenal
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 xl:flex xl:flex-nowrap items-center gap-x-4 gap-y-3 xl:gap-x-5 2xl:gap-x-6">
            {headlineBrands.map((tool) => (
              <button
                key={tool.id}
                type="button"
                onClick={onScrollToStack}
                onMouseEnter={() => cursorBus.set({ label: '', mode: 'pointer' })}
                onMouseLeave={() => cursorBus.reset()}
                className="group flex items-center gap-2 text-left transition-transform duration-300 hover:-translate-y-0.5 shrink-0"
              >
                <span className="no-invert relative flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#0A0A0D]/12 bg-[#0B0B10] shadow-sm transition-all duration-300 group-hover:scale-105 group-hover:border-[#FF4D29]/60">
                  <BrandLogo
                    logoKey={tool.logoKey}
                    brandColor={tool.brandColor}
                    size={18}
                  />
                </span>
                <span className="font-display text-[12px] 2xl:text-[13px] font-semibold text-[#0A0A0D] group-hover:text-[#FF4D29] transition-colors whitespace-nowrap">
                  {tool.name}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
