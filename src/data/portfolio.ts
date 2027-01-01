export type ProjectCategory = '3D Web' | 'AI Agents' | 'Video Editing' | 'Software';

export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  client: string;
  year: string;
  category: ProjectCategory;
  tags: string[];
  image: string;
  summary: string;
  challenge: string;
  solution: string;
  metrics: { label: string; value: string }[];
  stack: string[];
  liveUrl: string;
  isMock: boolean;
}

export type StackLayerId = 'agents' | 'models' | 'infra' | 'creative';
export type ToolCategory = 'all' | StackLayerId;

export interface ToolItem {
  id: string;
  name: string;
  vendor: string;
  category: StackLayerId;
  role: string;
  badge?: string;
  description: string;
  brandColor: string;
  featured: boolean;
  /** Key mapped to real official SVG in /public/logos/ */
  logoKey:
    | 'antigravity'
    | 'claudecode'
    | 'codex'
    | 'deepseek'
    | 'hermes'
    | 'openclaw'
    | 'windsurf'
    | 'cline'
    | 'claude'
    | 'gemini'
    | 'grok'
    | 'qwen'
    | 'kimi'
    | 'perplexity'
    | 'ollama'
    | 'huggingface'
    | 'langgraph'
    | 'crewai'
    | 'n8n'
    | 'mcp'
    | 'make'
    | 'firecrawl'
    | 'playwright'
    | 'supabase'
    | 'vercel'
    | 'threejs'
    | 'gsap'
    | 'blender'
    | 'davinci'
    | 'kling'
    | 'runway'
    | 'comfyui'
    | 'elevenlabs'
    | 'suno';
}

export interface StackLayerMeta {
  id: StackLayerId;
  layer: string;
  title: string;
  italic: string;
  subtitle: string;
  accent: string;
}

export interface GalleryItem {
  id: string;
  index: string;
  title: string;
  location: string;
  date: string;
  aspect: 'portrait' | 'landscape' | 'tall' | 'square';
  image: string;
  caption: string;
  column: 0 | 1 | 2;
}

export interface CapabilityItem {
  index: string;
  title: string;
  italicWord: string;
  tagline: string;
  description: string;
  deliverables: string[];
  metric: string;
}

export const PROFILE = {
  brand: 'SHUBHAM',
  fullName: 'Shubham Chaurasiya',
  firstName: 'Shubham',
  lastName: 'Chaurasiya',
  roleLine: '3D Web Experiences · AI Agents & Automation · Video Craft',
  heroSummary:
    'I engineer interactive 3D websites, autonomous AI agent pipelines, and cinema-grade video edits — built to make brands impossible to scroll past.',
  availability: 'OPEN FOR SELECT CLIENT PROJECTS',
  location: 'VARANASI, UP · INDIA',
  email: 'iamshubhdev@gmail.com',
  phone: '+91 8423926608',
  whatsappUrl: 'https://wa.me/918423926608',
  socials: [
    { label: 'Instagram', handle: '@sxn.99x', url: 'https://www.instagram.com/sxn.99x/' },
    { label: 'LinkedIn', handle: 'Shubham Nagvanshi', url: 'https://www.linkedin.com/in/shubham-nagvanshi-756b4236a' },
    { label: 'WhatsApp', handle: '+91 8423926608', url: 'https://wa.me/918423926608' },
    { label: 'GitHub', handle: 'Adding soon', url: '#contact' },
  ],
  stats: [
    { value: '40+', label: 'Builds & Experiments', note: 'Studio archive' },
    { value: '34+', label: 'AI & Craft Tools', note: 'Live stack' },
    { value: '60fps', label: 'WebGL & Scroll Target', note: 'Performance' },
    { value: '24/7', label: 'Agent Automation', note: 'Execution' },
  ],
};

export const STACK_LAYERS: StackLayerMeta[] = [
  {
    id: 'agents',
    layer: 'LAYER 01',
    title: 'Autonomous Agents &',
    italic: 'Harnesses',
    subtitle: 'Primary daily coding agents, runtimes & autonomous operators',
    accent: '#FF4D29',
  },
  {
    id: 'models',
    layer: 'LAYER 02',
    title: 'Frontier Models &',
    italic: 'Research',
    subtitle: 'Multi-model routing across cloud reasoning & local weights',
    accent: '#5B9BFF',
  },
  {
    id: 'infra',
    layer: 'LAYER 03',
    title: 'Automation, MCP &',
    italic: 'Ship Infra',
    subtitle: 'Orchestration graphs, web scraping, testing & global deployment',
    accent: '#3ECF8E',
  },
  {
    id: 'creative',
    layer: 'LAYER 04',
    title: '3D, Video &',
    italic: 'Generative Media',
    subtitle: 'Real-time WebGL, cinema finishing & next-gen AI video/audio',
    accent: '#F59E0B',
  },
];

export const TOOLS: ToolItem[] = [
  // LAYER 01 — Autonomous Agents & Coding Harnesses (8 unique flagship brands — zero duplicates!)
  {
    id: 'antigravity',
    name: 'Antigravity',
    vendor: 'Google',
    category: 'agents',
    role: 'Agent-First IDE',
    badge: 'CORE',
    description: 'Primary autonomous workspace for orchestrating full-stack software, browsers, and interactive 3D web builds.',
    brandColor: '#4285F4',
    featured: true,
    logoKey: 'antigravity',
  },
  {
    id: 'claudecode',
    name: 'Claude Code',
    vendor: 'Anthropic',
    category: 'agents',
    role: 'Agentic Engineering',
    badge: 'CORE',
    description: 'Terminal-native coding agent for architecture planning, complex refactors, and surgical multi-file builds.',
    brandColor: '#D97757',
    featured: true,
    logoKey: 'claudecode',
  },
  {
    id: 'codex',
    name: 'OpenAI Codex',
    vendor: 'OpenAI',
    category: 'agents',
    role: 'Parallel Coding Agent',
    badge: 'CORE',
    description: 'High-velocity autonomous coding agent built for isolated sandboxes, PR automation, and rapid iteration.',
    brandColor: '#7A9DFF',
    featured: true,
    logoKey: 'codex',
  },
  {
    id: 'deepseek',
    name: 'DeepSeek',
    vendor: 'DeepSeek AI',
    category: 'agents',
    role: 'R1 Reasoning · dsh Harness',
    badge: 'R1 + DSH',
    description: 'Combining DeepSeek-R1 deep reasoning with DeepSeek Harness (dsh) modular plugin agent loops in one unified runtime.',
    brandColor: '#4D6BFE',
    featured: true,
    logoKey: 'deepseek',
  },
  {
    id: 'hermes',
    name: 'Hermes Agent',
    vendor: 'Nous Research',
    category: 'agents',
    role: 'Self-Improving Agent',
    description: 'Persistent autonomous agent framework with structured memory, tool mastery, and long-horizon task execution.',
    brandColor: '#E5C07B',
    featured: true,
    logoKey: 'hermes',
  },
  {
    id: 'openclaw',
    name: 'OpenClaw',
    vendor: 'Open-Source',
    category: 'agents',
    role: 'Action-First Personal AI',
    description: 'Local-first operator agent that connects real messaging channels, files, and workflows to act autonomously.',
    brandColor: '#FF4D29',
    featured: true,
    logoKey: 'openclaw',
  },
  {
    id: 'windsurf',
    name: 'Windsurf',
    vendor: 'Codeium',
    category: 'agents',
    role: 'Flow-State AI IDE',
    description: 'Context-aware agentic editor built for rapid prototyping and seamless human-AI code collaboration.',
    brandColor: '#09B6A2',
    featured: true,
    logoKey: 'windsurf',
  },
  {
    id: 'cline',
    name: 'Cline',
    vendor: 'Open-Source',
    category: 'agents',
    role: 'Autonomous VS Agent',
    description: 'Open-source coding agent with MCP integration, browser verification, and bring-your-own model routing.',
    brandColor: '#C084FC',
    featured: true,
    logoKey: 'cline',
  },

  // LAYER 02 — Frontier Models & Research (8 tools)
  {
    id: 'claude',
    name: 'Claude',
    vendor: 'Anthropic',
    category: 'models',
    role: 'Frontier Reasoning',
    description: 'High-taste writing, system architecture, and nuanced creative direction.',
    brandColor: '#D97757',
    featured: false,
    logoKey: 'claude',
  },
  {
    id: 'gemini',
    name: 'Gemini',
    vendor: 'Google',
    category: 'models',
    role: 'Multimodal Engine',
    description: 'Native vision, video understanding, and million-token codebase synthesis.',
    brandColor: '#5B9BFF',
    featured: false,
    logoKey: 'gemini',
  },
  {
    id: 'grok',
    name: 'Grok',
    vendor: 'xAI',
    category: 'models',
    role: 'Live-Web Intelligence',
    description: 'Real-time signal tracking, rapid synthesis, and sharp exploratory reasoning.',
    brandColor: '#F5F3EE',
    featured: false,
    logoKey: 'grok',
  },
  {
    id: 'qwen',
    name: 'Qwen',
    vendor: 'Alibaba Cloud',
    category: 'models',
    role: 'Open Coding Models',
    description: 'Fast open-weight coding and multilingual models for private self-hosted pipelines.',
    brandColor: '#6F5BFF',
    featured: false,
    logoKey: 'qwen',
  },
  {
    id: 'kimi',
    name: 'Kimi',
    vendor: 'Moonshot AI',
    category: 'models',
    role: 'Long-Context Agent',
    description: 'Ultra-long context reasoning and deep research synthesis across documents.',
    brandColor: '#38BDF8',
    featured: false,
    logoKey: 'kimi',
  },
  {
    id: 'perplexity',
    name: 'Perplexity',
    vendor: 'Perplexity AI',
    category: 'models',
    role: 'Cited Web Research',
    description: 'Verified deep-web research fueling strategy briefs and agent knowledge layers.',
    brandColor: '#20B8CD',
    featured: false,
    logoKey: 'perplexity',
  },
  {
    id: 'ollama',
    name: 'Ollama',
    vendor: 'Local Runtime',
    category: 'models',
    role: 'Local Model Serving',
    description: 'Running quantized open-weight LLMs privately on local hardware with zero API lag.',
    brandColor: '#FAF8F4',
    featured: false,
    logoKey: 'ollama',
  },
  {
    id: 'huggingface',
    name: 'Hugging Face',
    vendor: 'Open ML Hub',
    category: 'models',
    role: 'Weights & Spaces',
    description: 'Evaluating open checkpoints, datasets, and custom inference endpoints.',
    brandColor: '#FFD21E',
    featured: false,
    logoKey: 'huggingface',
  },

  // LAYER 03 — Automation, MCP & Ship Infra (9 tools)
  {
    id: 'langgraph',
    name: 'LangGraph',
    vendor: 'LangChain',
    category: 'infra',
    role: 'Stateful Agent Graphs',
    description: 'Deterministic multi-step agent loops with persistence and human-in-the-loop stops.',
    brandColor: '#2DD4BF',
    featured: false,
    logoKey: 'langgraph',
  },
  {
    id: 'crewai',
    name: 'CrewAI',
    vendor: 'Multi-Agent',
    category: 'infra',
    role: 'Role-Based Crews',
    description: 'Coordinating specialized research, copy, and QA agents toward shared goals.',
    brandColor: '#FF5A50',
    featured: false,
    logoKey: 'crewai',
  },
  {
    id: 'n8n',
    name: 'n8n',
    vendor: 'Workflow Engine',
    category: 'infra',
    role: 'AI Automation Flows',
    description: 'Self-hosted visual automation wiring webhooks, CRMs, WhatsApp & AI agents.',
    brandColor: '#EA4B71',
    featured: false,
    logoKey: 'n8n',
  },
  {
    id: 'mcp',
    name: 'MCP Protocol',
    vendor: 'Open Standard',
    category: 'infra',
    role: 'Agent Tool Bridge',
    description: 'Connecting agents securely to APIs, browsers, Figma, and live databases.',
    brandColor: '#FAF8F4',
    featured: false,
    logoKey: 'mcp',
  },
  {
    id: 'make',
    name: 'Make',
    vendor: 'Automation',
    category: 'infra',
    role: 'Rapid Client Ops',
    description: 'Fast visual client automations connecting forms, sheets, mail, and Slack.',
    brandColor: '#B55CFF',
    featured: false,
    logoKey: 'make',
  },
  {
    id: 'firecrawl',
    name: 'Firecrawl',
    vendor: 'Web Data',
    category: 'infra',
    role: 'LLM-Ready Scraping',
    description: 'Turning live websites into clean structured markdown for agent RAG pipelines.',
    brandColor: '#FF7043',
    featured: false,
    logoKey: 'firecrawl',
  },
  {
    id: 'playwright',
    name: 'Playwright',
    vendor: 'Automation',
    category: 'infra',
    role: 'Browser Control & QA',
    description: 'Automated visual testing, scraping, and real-browser agent verification.',
    brandColor: '#45BA4B',
    featured: false,
    logoKey: 'playwright',
  },
  {
    id: 'supabase',
    name: 'Supabase',
    vendor: 'Backend',
    category: 'infra',
    role: 'Postgres · Vectors · Auth',
    description: 'Production database, pgvector embeddings, and auth powering full-stack apps.',
    brandColor: '#3ECF8E',
    featured: false,
    logoKey: 'supabase',
  },
  {
    id: 'vercel',
    name: 'Vercel',
    vendor: 'Edge Cloud',
    category: 'infra',
    role: 'Global Deployment',
    description: 'Instant zero-config previews and edge-cached production shipping.',
    brandColor: '#FAF8F4',
    featured: false,
    logoKey: 'vercel',
  },

  // LAYER 04 — 3D, Video & Generative Media (9 tools)
  {
    id: 'threejs',
    name: 'Three.js / R3F',
    vendor: 'WebGL Engine',
    category: 'creative',
    role: 'Real-Time 3D Web',
    description: 'Custom GLSL shaders, studio light rigs, instanced geometry & scroll scenes.',
    brandColor: '#FAF8F4',
    featured: false,
    logoKey: 'threejs',
  },
  {
    id: 'gsap',
    name: 'GSAP + Lenis',
    vendor: 'Motion Stack',
    category: 'creative',
    role: 'Scroll Choreography',
    description: 'Pinned chapters, scrubbed timelines, horizontal tracks & inertia physics.',
    brandColor: '#A3FF12',
    featured: false,
    logoKey: 'gsap',
  },
  {
    id: 'blender',
    name: 'Blender',
    vendor: '3D Suite',
    category: 'creative',
    role: 'Sculpt & Look-Dev',
    description: 'Product modeling, camera blocking, lighting, and lightweight GLB exports.',
    brandColor: '#F5792A',
    featured: false,
    logoKey: 'blender',
  },
  {
    id: 'davinci',
    name: 'DaVinci Resolve',
    vendor: 'Blackmagic',
    category: 'creative',
    role: 'Edit, Grade & Sound',
    description: 'High-retention cuts, node-based film color grading, and final audio mix.',
    brandColor: '#FF5E5E',
    featured: false,
    logoKey: 'davinci',
  },
  {
    id: 'kling',
    name: 'Kling AI',
    vendor: 'Video Gen',
    category: 'creative',
    role: 'Cinema AI Video',
    description: 'Next-gen motion shots, B-roll expansion, and stylized hero sequences.',
    brandColor: '#38BDF8',
    featured: false,
    logoKey: 'kling',
  },
  {
    id: 'runway',
    name: 'Runway',
    vendor: 'Gen Video',
    category: 'creative',
    role: 'Motion & VFX Studio',
    description: 'Creative camera motion control, rotoscoping, and visual concept loops.',
    brandColor: '#FAF8F4',
    featured: false,
    logoKey: 'runway',
  },
  {
    id: 'comfyui',
    name: 'ComfyUI',
    vendor: 'Node Pipeline',
    category: 'creative',
    role: 'Custom Visual Flows',
    description: 'Controllable node-based image & video generation with consistent brand look.',
    brandColor: '#34D399',
    featured: false,
    logoKey: 'comfyui',
  },
  {
    id: 'elevenlabs',
    name: 'ElevenLabs',
    vendor: 'AI Audio',
    category: 'creative',
    role: 'Voice & SFX Engine',
    description: 'Studio-quality narration, realistic SFX risers, and conversational voice agents.',
    brandColor: '#FAF8F4',
    featured: false,
    logoKey: 'elevenlabs',
  },
  {
    id: 'suno',
    name: 'Suno',
    vendor: 'AI Music',
    category: 'creative',
    role: 'Original Soundtracks',
    description: 'Tailored launch-film beds and atmospheric scores matched to cut rhythm.',
    brandColor: '#F59E0B',
    featured: false,
    logoKey: 'suno',
  },
];

export const CAPABILITIES: CapabilityItem[] = [
  {
    index: '01',
    title: '3D Websites & Interactive',
    italicWord: 'Software',
    tagline: 'Scroll-driven cinema built in real-time WebGL.',
    description:
      'Custom product showcases, launch sites, and portfolios engineered with Three.js, React Three Fiber, GSAP ScrollTrigger, and Lenis — pairing bespoke art direction with AI-accelerated full-stack speed.',
    deliverables: [
      'Real-time 3D WebGL Scenes',
      'Scroll-Scrubbed Storytelling',
      'Bespoke React / Vite Software',
      'Custom Shaders & Micro-Motion',
    ],
    metric: '0.1s–60fps',
  },
  {
    index: '02',
    title: 'AI Agents & Autonomous',
    italicWord: 'Automation',
    tagline: 'Systems that research, build, route, and ship around the clock.',
    description:
      'From personal operator agents in OpenClaw and Hermes Agent to modular plugin pipelines in DeepSeek (R1 + dsh Harness), LangGraph, n8n, and custom MCP servers — I turn repetitive work into reliable autonomous systems.',
    deliverables: [
      'Multi-Agent Orchestration',
      'Custom MCP Tool Integrations',
      'Lead, Ops & Content Pipelines',
      'Local & Hybrid Agent Runtimes',
    ],
    metric: '24 / 7 OPS',
  },
  {
    index: '03',
    title: 'Video Editing & Visual',
    italicWord: 'Direction',
    tagline: 'Sharp pacing, sound design, and frames people rewatch.',
    description:
      'High-retention launch films, Instagram reels, brand teasers, and AI-hybrid motion cuts — edited with disciplined rhythm, DaVinci filmic color grading, Kling/Runway shots, and crisp audio architecture.',
    deliverables: [
      'Launch Films & Brand Reels',
      'Retention-Engineered Pacing',
      'Color Grading & Sound Design',
      'AI-Hybrid Motion Sequences',
    ],
    metric: '4K / 24–60P',
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'aether-audio',
    index: '01',
    title: 'Aether One',
    client: 'Aether Acoustics',
    year: '2026',
    category: '3D Web',
    tags: ['Three.js', 'GSAP ScrollTrigger', 'Product Launch'],
    image: '/images/project-aether.webp',
    summary:
      'Interactive spatial-audio launch site featuring scroll-choreographed lighting, exploded acoustic layers, and sub-second transitions.',
    challenge:
      'Translate studio-grade headphone hardware acoustics into a browser experience that feels tactile on both desktop GPUs and mobile screens.',
    solution:
      'Built a studio-lit WebGL presentation tied directly to Lenis scroll progress with crisp typographic chapters and graceful mobile fallback.',
    metrics: [
      { label: 'Avg. Time on Page', value: '3m 42s' },
      { label: 'Frame Target', value: '60 fps' },
      { label: 'Pre-Order Lift', value: '+38%' },
    ],
    stack: ['React', 'Three.js', 'R3F', 'GSAP', 'Lenis'],
    liveUrl: '#contact',
    isMock: false,
  },
  {
    id: 'veloce-agents',
    index: '02',
    title: 'Veloce Ops',
    client: 'Veloce Growth Lab',
    year: '2026',
    category: 'AI Agents',
    tags: ['OpenClaw', 'Hermes Agent', 'n8n'],
    image: '/images/project-veloce.webp',
    summary:
      'Autonomous multi-agent operations backbone qualifying inbound leads, drafting tailored briefs, and syncing CRM reports automatically.',
    challenge:
      'The team lost 22+ hours weekly manually sorting inquiries, researching prospects, and assembling repetitive pitch decks.',
    solution:
      'Deployed chained autonomous agents via OpenClaw and Hermes Agent with structured tool-calling, Firecrawl enrichment, and human-in-the-loop approvals.',
    metrics: [
      { label: 'Hours Saved / Wk', value: '24 hrs' },
      { label: 'Response Time', value: '< 90s' },
      { label: 'Automation Rate', value: '86%' },
    ],
    stack: ['OpenClaw', 'Hermes Agent', 'Claude Code', 'MCP', 'n8n'],
    liveUrl: '#contact',
    isMock: false,
  },
  {
    id: 'kuro-pavilion',
    index: '03',
    title: 'Kuro Studio',
    client: 'Kuro Architecture',
    year: '2025',
    category: '3D Web',
    tags: ['Editorial Web', 'Shaders', 'Interactive'],
    image: '/images/project-kuro.webp',
    summary:
      'Brutalist monograph portfolio for an architectural practice with smooth camera glides, parallax plates, and OLED-black minimalism.',
    challenge:
      'Replace a slow, cluttered template site with a calm architectural presence worthy of international design awards.',
    solution:
      'Designed a Swiss-grid typographic rhythm over crisp glass imagery with scroll-scrubbed horizontal plates and custom cursor feedback.',
    metrics: [
      { label: 'Lighthouse Perf', value: '96' },
      { label: 'Bounce Drop', value: '-41%' },
      { label: 'Client Inquiries', value: '2.8×' },
    ],
    stack: ['Vite', 'React', 'TypeScript', 'GSAP', 'Lenis'],
    liveUrl: '#contact',
    isMock: false,
  },
  {
    id: 'pulse-film',
    index: '04',
    title: 'Pulse Cut 04',
    client: 'Pulse Creators',
    year: '2026',
    category: 'Video Editing',
    tags: ['Launch Film', 'DaVinci Grade', 'Kling AI'],
    image: '/images/project-pulse.webp',
    summary:
      'Six-part product launch film and vertical reel campaign crafted with aggressive hook pacing, custom ElevenLabs SFX, and filmic grading.',
    challenge:
      'Stand out inside crowded short-form feeds without relying on loud gimmicky transitions or generic AI-generated visuals.',
    solution:
      'Built tight 2.4-second visual rhythm arcs paired with bespoke typographic callouts, dark obsidian grading, and spatial sound risers.',
    metrics: [
      { label: '3s Hook Hold', value: '74%' },
      { label: 'Avg. Completion', value: '61%' },
      { label: 'Campaign Views', value: '1.4M' },
    ],
    stack: ['DaVinci Resolve', 'Kling AI', 'Runway', 'ElevenLabs'],
    liveUrl: '#contact',
    isMock: false,
  },
  {
    id: 'nexus-harness',
    index: '05',
    title: 'Nexus Runtime',
    client: 'Internal R&D',
    year: '2026',
    category: 'Software',
    tags: ['DeepSeek dsh', 'OpenAI Codex', 'LangGraph'],
    image: '/images/project-nexus.webp',
    summary:
      'Unified local developer workbench orchestrating Claude Code, OpenAI Codex, and DeepSeek (R1 + dsh Harness) inside modular plugin loops.',
    challenge:
      'Switching across fragmented agent CLIs, model endpoints, and logs slowed down rapid software prototyping.',
    solution:
      'Created a clean trajectory interface routing deep reasoning to DeepSeek-R1, architecture to Claude Code, and parallel execution patches through Codex.',
    metrics: [
      { label: 'Ship Velocity', value: '3.4×' },
      { label: 'Model Routing', value: '6 Engines' },
      { label: 'Token Cost Drop', value: '-52%' },
    ],
    stack: ['DeepSeek', 'Claude Code', 'Codex', 'Antigravity', 'LangGraph'],
    liveUrl: '#contact',
    isMock: false,
  },
];

export const GALLERY: GalleryItem[] = [
  {
    id: 'gal-01',
    index: 'FIG. 01',
    title: 'Prism & Caustic Light',
    location: 'Look-Dev Study · Glass Optics',
    date: '2026',
    aspect: 'landscape',
    image: '/images/gallery-prism.webp',
    caption: 'Smoked optical glass splitting a single shaft of daylight — refraction studies for 3D shaders.',
    column: 0,
  },
  {
    id: 'gal-02',
    index: 'FIG. 02',
    title: 'After-Hours Build Desk',
    location: 'Look-Dev · Workspace',
    date: '2026',
    aspect: 'landscape',
    image: '/images/gallery-02.webp',
    caption: 'Late-night iterations between WebGL shaders, agent loops, and espresso.',
    column: 1,
  },
  {
    id: 'gal-03',
    index: 'FIG. 03',
    title: 'Form & Daylight',
    location: 'Look-Dev · Architecture',
    date: '2025',
    aspect: 'tall',
    image: '/images/gallery-03.webp',
    caption: 'Geometry, negative space, and shadow — the same language applied to digital interfaces.',
    column: 2,
  },
  {
    id: 'gal-04',
    index: 'FIG. 04',
    title: 'Blue Hour Transit',
    location: 'Look-Dev · Street',
    date: '2026',
    aspect: 'portrait',
    image: '/images/gallery-04.webp',
    caption: 'Motion blur and quiet contrast at dusk — reference mood for reel pacing and color.',
    column: 0,
  },
  {
    id: 'gal-05',
    index: 'FIG. 05',
    title: 'Glass & Aperture',
    location: 'Look-Dev · Optics',
    date: '2026',
    aspect: 'square',
    image: '/images/gallery-05.webp',
    caption: 'Precision hardware detail — inspiration for brushed-metal shaders and rim lighting.',
    column: 1,
  },
  {
    id: 'gal-06',
    index: 'FIG. 06',
    title: 'Quiet Ridge Horizon',
    location: 'Look-Dev · Landscape',
    date: '2025',
    aspect: 'landscape',
    image: '/images/gallery-06.webp',
    caption: 'Atmosphere over noise — minimal depth carried straight into 3D scene design.',
    column: 2,
  },
];

export const PROCESS_STEPS = [
  {
    step: '01',
    title: 'Discovery & Angle',
    duration: 'Day 01–02',
    body: 'We sharpen your story, target audience, conversion goal, and what must feel unforgettable within the first 3 seconds.',
  },
  {
    step: '02',
    title: 'Direction & 3D Prototype',
    duration: 'Day 03–06',
    body: 'Typography, palette, scroll rhythm, and a live interactive 3D hero proof — so you feel the website before full build.',
  },
  {
    step: '03',
    title: 'Build & Agent Wiring',
    duration: 'Day 07–14',
    body: 'Full React + WebGL build, GSAP scroll choreography, custom video cuts, or autonomous AI agent pipelines wired end to end.',
  },
  {
    step: '04',
    title: 'Polish, Launch & Handover',
    duration: 'Final Pass',
    body: 'Performance tuning, mobile refinement, clean modular code handover, and ongoing iteration support if you want to scale.',
  },
];
