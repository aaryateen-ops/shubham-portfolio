import { ToolItem } from '../data/portfolio';

interface LogoConfig {
  src: string;
  /** True when the SVG itself already carries authentic multi-color fills */
  nativeColor?: boolean;
  /** Optical balance multiplier */
  scale?: number;
}

const LOGO_MAP: Record<ToolItem['logoKey'], LogoConfig> = {
  // Layer 01 — Agents & Coding Harnesses
  antigravity: { src: '/logos/antigravity.svg', nativeColor: true, scale: 0.98 },
  claudecode: { src: '/logos/claudecode.svg', nativeColor: true, scale: 1.0 },
  codex: { src: '/logos/codex.svg', nativeColor: true, scale: 1.08 },
  deepseek: { src: '/logos/deepseek.svg', nativeColor: true, scale: 1.08 },
  hermes: { src: '/logos/hermes.svg', scale: 1.04 },
  openclaw: { src: '/logos/openclaw.svg', nativeColor: true, scale: 1.04 },
  windsurf: { src: '/logos/windsurf.svg', scale: 1.0 },
  cline: { src: '/logos/cline.svg', scale: 0.98 },

  // Layer 02 — Frontier Models & Research
  claude: { src: '/logos/claude.svg', nativeColor: true, scale: 0.96 },
  gemini: { src: '/logos/gemini.svg', nativeColor: true, scale: 0.96 },
  grok: { src: '/logos/grok.svg', scale: 0.92 },
  qwen: { src: '/logos/qwen.svg', nativeColor: true, scale: 0.98 },
  kimi: { src: '/logos/kimi.svg', nativeColor: true, scale: 0.98 },
  perplexity: { src: '/logos/perplexity.svg', nativeColor: true, scale: 0.98 },
  ollama: { src: '/logos/ollama.svg', scale: 1.0 },
  huggingface: { src: '/logos/huggingface.svg', nativeColor: true, scale: 1.04 },

  // Layer 03 — Automation, MCP & Infra
  langgraph: { src: '/logos/langgraph.svg', nativeColor: true, scale: 1.04 },
  crewai: { src: '/logos/crewai.svg', nativeColor: true, scale: 1.02 },
  n8n: { src: '/logos/n8n.svg', scale: 1.06 },
  mcp: { src: '/logos/mcp.svg', scale: 0.92 },
  make: { src: '/logos/make.svg', nativeColor: true, scale: 1.0 },
  firecrawl: { src: '/logos/firecrawl.svg', nativeColor: true, scale: 1.0 },
  playwright: { src: '/logos/playwright.svg', scale: 1.02 },
  supabase: { src: '/logos/supabase.svg', scale: 0.96 },
  vercel: { src: '/logos/vercel.svg', scale: 0.88 },

  // Layer 04 — 3D, Video & Generative Media
  threejs: { src: '/logos/threejs.svg', scale: 0.96 },
  gsap: { src: '/logos/gsap.svg', scale: 1.02 },
  blender: { src: '/logos/blender.svg', scale: 0.98 },
  davinci: { src: '/logos/davinci.svg', scale: 0.98 },
  kling: { src: '/logos/kling.svg', nativeColor: true, scale: 1.0 },
  runway: { src: '/logos/runway.svg', scale: 0.96 },
  comfyui: { src: '/logos/comfyui.svg', nativeColor: true, scale: 1.0 },
  elevenlabs: { src: '/logos/elevenlabs.svg', scale: 0.88 },
  suno: { src: '/logos/suno.svg', scale: 0.92 },
};

export function BrandLogo({
  logoKey,
  brandColor,
  size = 28,
  className = '',
}: {
  logoKey: ToolItem['logoKey'];
  brandColor: string;
  size?: number;
  className?: string;
}) {
  const cfg = LOGO_MAP[logoKey];
  const dim = { width: size, height: size, transform: `scale(${cfg.scale ?? 1})` };

  if (cfg.nativeColor) {
    return (
      <div
        className={`relative shrink-0 inline-flex items-center justify-center ${className}`}
        style={dim}
      >
        <img
          src={cfg.src}
          alt=""
          loading="lazy"
          draggable={false}
          className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-110"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative shrink-0 inline-flex items-center justify-center ${className}`}
      style={dim}
    >
      <span
        aria-hidden="true"
        className="w-full h-full transition-transform duration-300 group-hover:scale-110"
        style={{
          backgroundColor: brandColor,
          WebkitMaskImage: `url(${cfg.src})`,
          maskImage: `url(${cfg.src})`,
          WebkitMaskRepeat: 'no-repeat',
          maskRepeat: 'no-repeat',
          WebkitMaskPosition: 'center',
          maskPosition: 'center',
          WebkitMaskSize: 'contain',
          maskSize: 'contain',
        }}
      />
    </div>
  );
}
