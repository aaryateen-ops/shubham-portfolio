import { useRef, useState, MouseEvent } from 'react';
import { STACK_LAYERS, TOOLS, ToolCategory, ToolItem } from '../data/portfolio';
import { BrandLogo } from './BrandLogo';
import { cursorBus } from '../lib/scrollState';

const FILTERS: { id: ToolCategory; label: string; count: number }[] = [
  { id: 'all', label: 'All Tools', count: TOOLS.length },
  { id: 'agents', label: 'Agents', count: TOOLS.filter((t) => t.category === 'agents').length },
  { id: 'models', label: 'Models', count: TOOLS.filter((t) => t.category === 'models').length },
  { id: 'infra', label: 'Infra & MCP', count: TOOLS.filter((t) => t.category === 'infra').length },
  { id: 'creative', label: '3D & Media', count: TOOLS.filter((t) => t.category === 'creative').length },
];

/**
 * COMPLETELY REBUILT 04 / AI STACK PLAYGROUND (Warm Gallery Paper #F3F2ED):
 * - Interactive macOS-style MAGNETIC FISHEYE LOGO DOCK (move mouse near any flagship
 *   icon and it magnifies + lifts smoothly with neighbor wave physics!)
 * - Crisp editorial directory of all 34 unique verified tools with a LIVE
 *   cursor-following floating preview card when hovering any tool!
 */
export function AIStack() {
  const [filter, setFilter] = useState<ToolCategory>('all');
  const [dockX, setDockX] = useState<number | null>(null);
  const [hoveredTool, setHoveredTool] = useState<ToolItem | null>(null);
  const [hoveredDockTool, setHoveredDockTool] = useState<ToolItem | null>(null);
  const dockRef = useRef<HTMLDivElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const iconRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const flagshipTools = TOOLS.filter((t) => t.featured);
  const visibleTools =
    filter === 'all' ? TOOLS : TOOLS.filter((t) => t.category === filter);

  // Smooth magnetic dock proximity magnification
  const handleDockMove = (e: MouseEvent<HTMLDivElement>) => {
    setDockX(e.clientX);
  };
  const handleDockLeave = () => {
    setDockX(null);
    setHoveredDockTool(null);
  };

  // Cursor-following floating preview card for the 34-tool directory
  const handleTableMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!previewRef.current) return;
    const x = e.clientX + 26;
    const y = e.clientY - 72;
    const clampedX = Math.min(window.innerWidth - 310, Math.max(16, x));
    const clampedY = Math.min(window.innerHeight - 200, Math.max(88, y));
    previewRef.current.style.transform = `translate3d(${clampedX}px, ${clampedY}px, 0)`;
  };

  const getDockScale = (idx: number) => {
    const el = iconRefs.current[idx];
    if (dockX === null || !el) return 1;
    const rect = el.getBoundingClientRect();
    const center = rect.left + rect.width / 2;
    const dist = Math.abs(dockX - center);
    const maxDist = 170;
    if (dist > maxDist) return 1;
    // Smooth cosine wave lift
    const ratio = 1 - dist / maxDist;
    return 1 + Math.pow(Math.cos(((1 - ratio) * Math.PI) / 2), 2) * 0.62;
  };

  return (
    <section
      id="stack"
      data-theme="light"
      onMouseMove={handleTableMove}
      className="relative z-20 bg-[#F3F2ED] text-[#0A0A0D] py-28 md:py-36 px-5 md:px-10 overflow-x-clip rounded-t-[36px] md:rounded-t-[52px] -mt-[38px] md:-mt-[54px]"
    >
      <div className="max-w-[1680px] mx-auto">
        {/* Archival Editorial Top Bar */}
        <div className="dotted-t pt-7 mb-12 flex flex-wrap items-center justify-between gap-4 font-mono text-[10.5px] uppercase tracking-[0.2em] text-black/55">
          <span className="inline-flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-[#FF4D29]" />
            04 / AI &amp; Build Playground
          </span>
          <span className="text-[#FF4D29] font-medium">
            {TOOLS.length} Verified Tools · Hover for live preview
          </span>
        </div>

        {/* Monumental Header */}
        <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-8 mb-14">
          <div className="max-w-4xl">
            <h2
              data-reveal-headline
              data-velocity-skew
              className="font-poster uppercase text-[clamp(3.2rem,8vw,7.4rem)] leading-[0.86] text-[#0A0A0D]"
            >
              THE{' '}
              <span className="font-serif italic font-normal lowercase text-[#FF4D29] text-[0.78em]">
                stack
              </span>
              <span className="text-[#FF4D29]">.</span>
            </h2>
            <p className="mt-5 text-[16px] leading-[1.65] text-black/65 max-w-[58ch]">
              Move your mouse across the{' '}
              <span className="text-[#0A0A0D] font-medium">magnetic dock</span> below or glide over any row in the 34-tool directory — every engine ships real production speed.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {FILTERS.map((item) => {
              const active = filter === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setFilter(item.id)}
                  onMouseEnter={() => cursorBus.set({ label: '', mode: 'pointer' })}
                  onMouseLeave={() => cursorBus.reset()}
                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 font-mono text-[10px] uppercase tracking-[0.15em] transition-all duration-300 border ${
                    active
                      ? 'bg-[#0A0A0D] text-[#F3F2ED] border-[#0A0A0D]'
                      : 'bg-white/70 text-black/65 border-black/12 hover:border-black/40 hover:text-[#0A0A0D]'
                  }`}
                >
                  <span>{item.label}</span>
                  <span className={`text-[9px] ${active ? 'text-[#FF4D29]' : 'text-black/40'}`}>
                    {item.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* SIGNATURE MOUSE-PROXIMITY INTERACTION #1: Magnetic Fisheye Dock */}
        <div className="mb-16 md:mb-20 flex flex-col items-center">
          <div className="h-9 mb-3 flex items-center justify-center">
            {hoveredDockTool ? (
              <div className="inline-flex items-center gap-2 rounded-full bg-[#0A0A0D] px-4 py-1.5 text-[#FAF8F4] shadow-lg transition-all duration-200">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: hoveredDockTool.brandColor }}
                />
                <span className="font-display text-xs font-semibold">
                  {hoveredDockTool.name}
                </span>
                <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/60">
                  · {hoveredDockTool.role}
                </span>
              </div>
            ) : (
              <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-black/40">
                Move cursor across the dock ↑↓
              </span>
            )}
          </div>

          <div
            ref={dockRef}
            onMouseMove={handleDockMove}
            onMouseLeave={handleDockLeave}
            className="inline-flex flex-wrap sm:flex-nowrap items-end justify-center gap-3 sm:gap-4 rounded-[30px] border border-black/10 bg-white/88 backdrop-blur-xl px-5 sm:px-8 py-4 shadow-[0_26px_65px_-28px_rgba(10,10,13,0.28)]"
          >
            {flagshipTools.map((tool, i) => {
              const scale = getDockScale(i);
              const lift = (scale - 1) * 32;
              return (
                <button
                  key={tool.id}
                  ref={(el) => {
                    iconRefs.current[i] = el;
                  }}
                  type="button"
                  onMouseEnter={() => {
                    setHoveredDockTool(tool);
                    cursorBus.set({ label: '', mode: 'pointer' });
                  }}
                  onClick={() => setHoveredTool(tool)}
                  aria-label={tool.name}
                  className="no-invert relative flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-2xl bg-[#0C0C12] border border-black/10 transition-transform duration-150 ease-out will-change-transform"
                  style={{
                    transform: `translate3d(0, ${-lift}px, 0) scale(${scale})`,
                    transformOrigin: 'bottom center',
                    boxShadow:
                      scale > 1.2
                        ? `0 18px 34px -10px ${tool.brandColor}88`
                        : '0 8px 18px -10px rgba(0,0,0,0.35)',
                    zIndex: scale > 1.2 ? 20 : 1,
                  }}
                >
                  <BrandLogo
                    logoKey={tool.logoKey}
                    brandColor={tool.brandColor}
                    size={28}
                  />
                  {tool.badge && (
                    <span
                      className="absolute -top-2 -right-2 rounded-full bg-[#0A0A0D] border px-1.5 py-[1px] font-mono text-[6.5px] tracking-[0.06em] uppercase text-white"
                      style={{ borderColor: tool.brandColor }}
                    >
                      {tool.id === 'deepseek' ? 'R1+' : tool.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* CLEAN EDITORIAL INDEX DIRECTORY OF ALL 34 UNIQUE TOOLS */}
        <div className="dotted-t">
          {STACK_LAYERS.map((layerMeta) => {
            const layerTools = visibleTools.filter((t) => t.category === layerMeta.id);
            if (layerTools.length === 0) return null;

            return (
              <div
                key={layerMeta.id}
                className="py-10 dotted-b grid grid-cols-1 lg:grid-cols-12 gap-8"
              >
                <div className="lg:col-span-4 space-y-2">
                  <div className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-black/50">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: layerMeta.accent }}
                    />
                    {layerMeta.layer}
                  </div>
                  <h3 className="font-display text-2xl sm:text-3xl font-semibold tracking-[-0.03em] text-[#0A0A0D]">
                    {layerMeta.title}{' '}
                    <span
                      className="font-serif italic font-normal"
                      style={{ color: layerMeta.accent }}
                    >
                      {layerMeta.italic}
                    </span>
                  </h3>
                  <p className="text-[13.5px] leading-[1.6] text-black/55 max-w-[34ch]">
                    {layerMeta.subtitle}
                  </p>
                </div>

                <div className="lg:col-span-8 flex flex-wrap gap-2.5 content-start">
                  {layerTools.map((tool) => {
                    const isHovered = hoveredTool?.id === tool.id;
                    return (
                      <div
                        key={tool.id}
                        onMouseEnter={() => {
                          setHoveredTool(tool);
                          cursorBus.set({ label: '', mode: 'pointer' });
                        }}
                        onMouseLeave={() => {
                          setHoveredTool(null);
                          cursorBus.reset();
                        }}
                        className={`group flex items-center gap-3 rounded-2xl px-4 py-3 border transition-all duration-300 cursor-default ${
                          isHovered
                            ? 'bg-[#0A0A0D] text-[#FAF8F4] border-[#0A0A0D] -translate-y-1 shadow-xl'
                            : 'bg-white/85 text-[#0A0A0D] border-black/10 hover:border-black/35'
                        }`}
                      >
                        <span className="no-invert flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#0D0D13]">
                          <BrandLogo
                            logoKey={tool.logoKey}
                            brandColor={tool.brandColor}
                            size={18}
                          />
                        </span>
                        <div className="leading-tight">
                          <span className="block font-display text-[14.5px] font-semibold">
                            {tool.name}
                          </span>
                          <span
                            className={`block font-mono text-[9px] uppercase tracking-[0.12em] ${
                              isHovered ? 'text-white/60' : 'text-black/45'
                            }`}
                          >
                            {tool.role}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Cursor-Following Floating Tool Preview Card (Desktop only) */}
      <div
        ref={previewRef}
        aria-hidden="true"
        className={`no-invert pointer-events-none fixed top-0 left-0 z-[140] hidden lg:block w-[290px] rounded-2xl bg-[#0A0A0E] text-[#FAF8F4] p-5 border border-white/15 shadow-[0_30px_70px_-16px_rgba(0,0,0,0.55)] transition-opacity duration-200 ${
          hoveredTool ? 'opacity-100' : 'opacity-0'
        }`}
      >
        {hoveredTool && (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <span
                className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#13131A] border border-white/12"
                style={{ boxShadow: `0 0 24px -6px ${hoveredTool.brandColor}` }}
              >
                <BrandLogo
                  logoKey={hoveredTool.logoKey}
                  brandColor={hoveredTool.brandColor}
                  size={24}
                />
              </span>
              <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-white/55">
                {hoveredTool.vendor}
              </span>
            </div>
            <div>
              <h4 className="font-display text-lg font-semibold leading-tight">
                {hoveredTool.name}
              </h4>
              <p
                className="font-mono text-[9.5px] uppercase tracking-[0.14em] mt-0.5"
                style={{ color: hoveredTool.brandColor }}
              >
                {hoveredTool.role}
              </p>
            </div>
            <p className="text-[12.5px] leading-[1.55] text-[#C4BFB7]">
              {hoveredTool.description}
            </p>
          </div>
        )}
      </div>

      {/* Full-Bleed Crisp Dark Inline-Logo Marquee Strip */}
      <div className="marquee-wrap mt-20 -mx-5 md:-mx-10 bg-[#0A0A0D] text-[#FAF8F4] py-6 overflow-hidden select-none">
        <div className="marquee-track-left items-center gap-10">
          {[...TOOLS.slice(0, 17), ...TOOLS.slice(0, 17)].map((tool, idx) => (
            <span
              key={`mq1-${tool.id}-${idx}`}
              className="flex items-center gap-3 whitespace-nowrap"
            >
              <BrandLogo
                logoKey={tool.logoKey}
                brandColor={tool.brandColor}
                size={20}
              />
              <span className="font-display text-xl font-medium tracking-[-0.02em]">
                {tool.name}
              </span>
              <span className="h-1.5 w-1.5 rounded-full bg-[#FF4D29] ml-2" />
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
