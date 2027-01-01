import { useState, FormEvent, useEffect, useRef, MouseEvent } from 'react';
import { createPortal } from 'react-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUp, ArrowUpRight, Check, Copy, X } from 'lucide-react';
import { PROFILE } from '../data/portfolio';
import { cursorBus } from '../lib/scrollState';

gsap.registerPlugin(ScrollTrigger);

/**
 * Interactive Particle Wordmark Canvas:
 * Renders edge-to-edge "SHUBHAM" out of thousands of razor-sharp bone-ivory &
 * vermilion dots that EXPLOSIVELY scatter away from your mouse cursor with smooth
 * spring return physics!
 */
function InteractiveParticleWordmark({ text }: { text: string }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    interface Particle {
      hx: number;
      hy: number;
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      accent: boolean;
    }

    let particles: Particle[] = [];
    let width = 0;
    let height = 0;
    let raf = 0;
    const pointer = { x: -9999, y: -9999, active: false };

    const buildParticles = () => {
      const rect = wrap.getBoundingClientRect();
      width = Math.max(300, Math.floor(rect.width));
      height = Math.max(130, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Draw crisp condensed wordmark onto offscreen canvas to sample dot positions
      const off = document.createElement('canvas');
      off.width = width;
      off.height = height;
      const octx = off.getContext('2d');
      if (!octx) return;

      const fontSize = Math.min(width * 0.215, height * 0.88);
      octx.fillStyle = '#FFFFFF';
      octx.font = `900 ${fontSize}px "Anton", "Inter Tight", sans-serif`;
      octx.textAlign = 'center';
      octx.textBaseline = 'middle';
      octx.fillText(text, width / 2, height / 2 + fontSize * 0.04);

      const data = octx.getImageData(0, 0, width, height).data;
      const step = width < 640 ? 5 : 6;
      const next: Particle[] = [];

      for (let y = 0; y < height; y += step) {
        for (let x = 0; x < width; x += step) {
          const alpha = data[(y * width + x) * 4 + 3];
          if (alpha > 140) {
            next.push({
              hx: x,
              hy: y,
              x,
              y,
              vx: 0,
              vy: 0,
              size: width < 640 ? 1.55 : 1.9,
              accent: Math.random() < 0.14,
            });
          }
        }
      }
      particles = next;
    };

    buildParticles();
    window.addEventListener('resize', buildParticles);

    const onMove = (e: globalThis.MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
    };
    const onLeave = () => {
      pointer.active = false;
    };
    wrap.addEventListener('mousemove', onMove);
    wrap.addEventListener('mouseleave', onLeave);

    const radius = 115;

    const tick = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (pointer.active) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist < radius && dist > 0.01) {
            const force = ((radius - dist) / radius) * 9.5;
            p.vx += (dx / dist) * force;
            p.vy += (dy / dist) * force;
          }
        }

        // Crisp spring pull back home
        p.vx += (p.hx - p.x) * 0.085;
        p.vy += (p.hy - p.y) * 0.085;
        p.vx *= 0.82;
        p.vy *= 0.82;
        p.x += p.vx;
        p.y += p.vy;

        const speed = Math.hypot(p.vx, p.vy);
        if (speed > 1.2 || p.accent) {
          ctx.fillStyle = speed > 1.4 ? '#FF4D29' : 'rgba(255, 77, 41, 0.72)';
        } else {
          ctx.fillStyle = 'rgba(250, 248, 244, 0.85)';
        }
        ctx.fillRect(p.x - p.size * 0.5, p.y - p.size * 0.5, p.size, p.size);
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', buildParticles);
      wrap.removeEventListener('mousemove', onMove);
      wrap.removeEventListener('mouseleave', onLeave);
    };
  }, [text]);

  return (
    <div
      ref={wrapRef}
      onMouseEnter={() => cursorBus.set({ label: 'PLAY', mode: 'label' })}
      onMouseLeave={() => cursorBus.reset()}
      className="relative w-full h-[145px] sm:h-[210px] md:h-[260px] lg:h-[300px] cursor-crosshair select-none"
      aria-label={text}
    >
      <canvas ref={canvasRef} className="invert-with-theme w-full h-full block" />
      <span className="pointer-events-none absolute top-2 right-2 font-mono text-[9px] uppercase tracking-[0.2em] text-white/35">
        Move cursor across letters ✦
      </span>
    </div>
  );
}

/**
 * 08 / GRAND INTERACTIVE FINALE & FOOTER:
 * - Rising vermilion horizon arch
 * - Live scroll-drawing handwritten "Shubham" SVG signature
 * - MAGNETIC circular "START A PROJECT" button physically pulled by cursor
 * - Adam Perlis clean 4-column summary index
 * - EXPLOSIVE mouse-interactive particle "SHUBHAM" canvas wordmark!
 */
export function ContactFooter({
  onScrollTo,
  inquiryOpen,
  setInquiryOpen,
}: {
  onScrollTo: (href: string) => void;
  inquiryOpen: boolean;
  setInquiryOpen: (v: boolean) => void;
}) {
  const [copied, setCopied] = useState(false);
  const [sending, setSending] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [scope, setScope] = useState('3D Website');
  const [message, setMessage] = useState('');
  const [mag, setMag] = useState({ x: 0, y: 0 });
  const sigRef = useRef<SVGPathElement>(null);
  const footerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const path = sigRef.current;
    const footer = footerRef.current;
    if (!path || !footer) return;

    const length = path.getTotalLength();
    path.style.strokeDasharray = String(length);
    path.style.strokeDashoffset = String(length);

    const ctx = gsap.context(() => {
      gsap.to(path, {
        strokeDashoffset: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: footer,
          start: 'top 78%',
          end: 'top 25%',
          scrub: 0.7,
        },
      });
    }, footer);

    return () => ctx.revert();
  }, []);

  const handleMagneticMove = (e: MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    setMag({ x: dx * 0.34, y: dy * 0.34 });
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
    } catch {
      // Safe fallback
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  useEffect(() => {
    if (!inquiryOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setInquiryOpen(false);
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [inquiryOpen, setInquiryOpen]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (sending) return;
    setSending(true);
    setSubmitError('');

    try {
      // Use FormData without manually setting Content-Type so the browser sends a
      // simple CORS request (avoids preflight OPTIONS failures on formsubmit.co).
      const formData = new FormData();
      formData.append('name', name.trim());
      formData.append('email', email.trim());
      formData.append('_replyto', email.trim());
      formData.append('service', scope);
      formData.append('message', message.trim());
      formData.append('_subject', `New Portfolio Inquiry · ${scope} — ${name.trim()}`);
      formData.append('_template', 'table');
      formData.append('_captcha', 'false');

      const res = await fetch(`https://formsubmit.co/ajax/${PROFILE.email}`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
        },
        body: formData,
      });

      const data = (await res.json().catch(() => null)) as { success?: string | boolean; message?: string } | null;
      if (!res.ok || data?.success === 'false' || data?.success === false) {
        throw new Error(data?.message || 'Could not deliver right now. Please try Gmail or Email directly below.');
      }

      setSubmitted(true);
      setName('');
      setEmail('');
      setMessage('');
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      const isNetworkBlock = /failed to fetch|networkerror|load failed/i.test(msg);
      setSubmitError(
        isNetworkBlock
          ? 'Browser/ad-blocker or localhost network blocked FormSubmit. Use Gmail / Email below or test on your live domain.'
          : msg || 'Network error while sending. Please email me directly below.'
      );
    } finally {
      setSending(false);
    }
  };

  const inquirySubject = `Portfolio Inquiry · ${scope} — ${name || 'New Client'}`;
  const inquiryBody = `Name: ${name}\nEmail: ${email}\nService: ${scope}\n\n${message}`;
  const mailtoFallback = `mailto:${PROFILE.email}?subject=${encodeURIComponent(
    inquirySubject
  )}&body=${encodeURIComponent(inquiryBody)}`;
  const gmailFallback = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
    PROFILE.email
  )}&su=${encodeURIComponent(inquirySubject)}&body=${encodeURIComponent(inquiryBody)}`;

  return (
    <>
      <footer
        id="contact"
        data-theme="dark"
        ref={footerRef}
        className="relative z-20 pt-28 md:pt-40 pb-8 px-5 md:px-10 bg-[#050507] text-[#FAF8F4] overflow-hidden"
      >
        {/* Rising vermilion horizon glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 -bottom-[16%] -translate-x-1/2 w-[150vw] max-w-[2000px] h-[540px] md:h-[680px] rounded-[100%] bg-[radial-gradient(ellipse_at_center_top,rgba(255,77,41,0.34)_0%,rgba(255,77,41,0.08)_40%,transparent_70%)] blur-2xl"
        />

        <div className="relative z-10 max-w-[1680px] mx-auto border-t border-white/12 pt-12 md:pt-16">
          <div className="flex flex-wrap items-center justify-between gap-4 font-mono text-[10.5px] uppercase tracking-[0.2em] text-[#ABA69E] mb-12">
            <span className="inline-flex items-center gap-2.5">
              <span className="h-2 w-2 rounded-full bg-[#FF4D29] animate-pulse" />
              <span>08 / Grand Finale</span>
            </span>
            <span className="text-[#8E8981]">Open for freelance &amp; collaborations</span>
          </div>

          {/* Headline + Magnetic Orbiting CTA Button */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-8">
              <h2 className="font-poster uppercase text-[clamp(3.2rem,8.4vw,8rem)] leading-[0.86] text-[#FAF8F4]">
                HAVE A BOLD
                <span className="block">
                  IDEA?{' '}
                  <span className="font-serif italic font-normal lowercase text-[#FF4D29] text-[0.94em]">
                    let&apos;s build it.
                  </span>
                </span>
              </h2>

              <div className="mt-10 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={handleCopy}
                  onMouseEnter={() => cursorBus.set({ label: 'COPY', mode: 'label' })}
                  onMouseLeave={() => cursorBus.reset()}
                  className="inline-flex items-center gap-3 rounded-full border border-white/20 bg-[#0A0A10]/85 px-6 py-4 font-mono text-[11px] tracking-[0.06em] text-[#FAF8F4] transition-all duration-300 hover:border-[#FF4D29]"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 text-[#FF4D29]" />
                      <span>Copied email!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-[#ABA69E]" />
                      <span>{PROFILE.email}</span>
                    </>
                  )}
                </button>

                <a
                  href={PROFILE.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onMouseEnter={() => cursorBus.set({ label: 'CHAT', mode: 'label' })}
                  onMouseLeave={() => cursorBus.reset()}
                  className="inline-flex items-center gap-2 rounded-full border border-[#25D366]/45 bg-[#25D366]/10 px-6 py-4 font-mono text-[11px] tracking-[0.06em] text-[#FAF8F4] transition-all duration-300 hover:bg-[#25D366] hover:text-[#050507]"
                >
                  <span>WhatsApp {PROFILE.phone}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>

                <button
                  type="button"
                  onClick={() => onScrollTo('#hero')}
                  onMouseEnter={() => cursorBus.set({ label: 'TOP', mode: 'label' })}
                  onMouseLeave={() => cursorBus.reset()}
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-5 py-4 font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#FAF8F4] hover:border-[#FF4D29] hover:text-[#FF4D29] transition-colors"
                >
                  <span>$ replay --top</span>
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* MAGNETIC ORBITING CIRCULAR CTA + LIVE SIGNATURE */}
            <div className="lg:col-span-4 flex flex-col items-start lg:items-end gap-8">
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setInquiryOpen(true);
                }}
                onMouseMove={handleMagneticMove}
                onMouseEnter={() => cursorBus.set({ label: '', mode: 'hidden' })}
                onMouseLeave={() => {
                  setMag({ x: 0, y: 0 });
                  cursorBus.reset();
                }}
                style={{
                  transform: `translate3d(${mag.x}px, ${mag.y}px, 0)`,
                }}
                className="group relative flex h-40 w-40 md:h-48 md:w-48 flex-col items-center justify-center rounded-full bg-[#FF4D29] text-[#050507] shadow-[0_24px_70px_-14px_rgba(255,77,41,0.7)] transition-transform duration-200 ease-out hover:bg-[#FAF8F4]"
              >
                <ArrowUpRight className="w-6 h-6 mb-1 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" />
                <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.18em]">
                  Start a
                </span>
                <span className="font-display text-xl font-bold tracking-[-0.02em]">
                  Project
                </span>
              </button>

              <div className="flex flex-col lg:items-end">
                <svg
                  viewBox="0 0 360 110"
                  className="w-56 sm:w-64 h-auto overflow-visible"
                  aria-label="Shubham handwritten signature"
                >
                  <path
                    ref={sigRef}
                    d="M28 68 C48 22, 72 16, 62 46 C50 82, 18 82, 34 62 C52 40, 86 44, 92 64 C96 76, 114 34, 126 22 C132 18, 122 72, 124 72 C136 52, 152 48, 154 68 C156 80, 174 52, 186 58 C196 64, 194 74, 212 64 C228 54, 232 24, 240 20 C244 18, 236 74, 246 72 C258 68, 270 52, 280 62 C288 70, 302 52, 314 62 C322 68, 336 60, 344 58"
                    fill="none"
                    stroke="#FAF8F4"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span className="font-mono text-[9.5px] uppercase tracking-[0.22em] text-[#ABA69E]">
                  Signed · {PROFILE.fullName}
                </span>
              </div>
            </div>
          </div>

          {/* Adam Perlis Clean 4-Column Summary Matrix */}
          <div className="mt-20 pt-10 border-t border-white/12 grid grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="space-y-3">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#FF4D29]">
                Navigation
              </p>
              <div className="flex flex-wrap gap-2">
                {[
                  { l: 'Work', h: '#work' },
                  { l: 'AI Dial', h: '#dial' },
                  { l: 'Focus', h: '#about' },
                  { l: 'Stack', h: '#stack' },
                  { l: 'Reel', h: '#reel' },
                  { l: 'Gallery', h: '#gallery' },
                ].map((n) => (
                  <button
                    key={n.h}
                    type="button"
                    onClick={() => onScrollTo(n.h)}
                    className="rounded-full border border-white/12 bg-white/[0.04] px-3 py-1 font-mono text-[10px] text-[#FAF8F4]/85 hover:border-[#FF4D29] hover:text-[#FF4D29] transition-colors"
                  >
                    {n.l}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#FF4D29]">
                Services
              </p>
              <div className="flex flex-wrap gap-2">
                {['3D Websites', 'AI Agents', 'Automation', 'Video Editing', 'Brand Films'].map(
                  (svc) => (
                    <span
                      key={svc}
                      className="rounded-full border border-white/12 bg-white/[0.04] px-3 py-1 font-mono text-[10px] text-[#ABA69E]"
                    >
                      {svc}
                    </span>
                  )
                )}
              </div>
            </div>

            <div className="space-y-3">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#FF4D29]">
                Connect
              </p>
              <div className="flex flex-col gap-1.5">
                {PROFILE.socials.map((s) => {
                  const isExternal = s.url.startsWith('http');
                  return (
                    <a
                      key={s.label}
                      href={s.url}
                      target={isExternal ? '_blank' : undefined}
                      rel={isExternal ? 'noopener noreferrer' : undefined}
                      className="link-underline w-fit font-display text-[15px] text-[#FAF8F4]/85 hover:text-[#FF4D29] transition-colors"
                    >
                      {s.label}
                      <span className="ml-1.5 font-mono text-[9.5px] text-white/40">
                        {s.handle}
                      </span>
                    </a>
                  );
                })}
              </div>
            </div>

            <div className="space-y-3">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#FF4D29]">
                Studio Base
              </p>
              <p className="font-display text-base text-[#FAF8F4]">
                {PROFILE.fullName}
              </p>
              <p className="font-mono text-[10.5px] uppercase tracking-[0.15em] text-[#ABA69E]">
                {PROFILE.location}
              </p>
              <p className="font-mono text-[10.5px] text-[#ABA69E]">
                {PROFILE.phone}
              </p>
            </div>
          </div>

          {/* LIVE EXPLOSIVE PARTICLE "SHUBHAM" CANVAS WORDMARK */}
          <div className="mt-14 pt-6 border-t border-white/12">
            <InteractiveParticleWordmark text={PROFILE.brand} />
          </div>

          <div className="mt-4 pt-5 border-t border-white/12 flex flex-wrap items-center justify-between gap-4 font-mono text-[10px] uppercase tracking-[0.18em] text-[#ABA69E]">
            <span>© 2026 {PROFILE.fullName}</span>
            <span>Interactive WebGL · React · Three.js · GSAP · Lenis</span>
          </div>
        </div>
      </footer>

      {/* Project Inquiry Modal */}
      {inquiryOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-[200] flex items-center justify-center p-4 md:p-8 bg-[#050507]/88 backdrop-blur-md"
            role="dialog"
            aria-modal="true"
            aria-label="Start a project inquiry"
            onClick={() => setInquiryOpen(false)}
          >
            <div
              data-lenis-prevent
              className="relative w-full max-w-xl rounded-3xl bg-[#0E0E13] text-[#FAF8F4] border border-white/12 p-6 md:p-10 max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4 pb-6 border-b border-white/10">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#FF4D29] mb-2">
                    Project Brief · Direct Inquiry
                  </p>
                  <h3 className="font-display text-3xl font-medium tracking-[-0.03em]">
                    Tell me what you&apos;re building.
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setInquiryOpen(false)}
                  aria-label="Close inquiry modal"
                  className="h-10 w-10 shrink-0 rounded-full border border-white/20 flex items-center justify-center hover:bg-[#FF4D29] hover:border-[#FF4D29] hover:text-[#050507] transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {submitted ? (
                <div className="py-12 text-center space-y-4">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FF4D29] text-[#050507]">
                    <Check className="w-6 h-6" />
                  </div>
                  <h4 className="font-display text-2xl font-medium">
                    Inquiry sent successfully!
                  </h4>
                  <p className="text-[14px] leading-[1.65] text-[#ABA69E] max-w-sm mx-auto">
                    Your brief has been delivered directly to{' '}
                    <span className="text-[#FAF8F4]">{PROFILE.email}</span>. I&apos;ll get back to you soon!
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setInquiryOpen(false);
                    }}
                    className="mt-4 rounded-full bg-[#FAF8F4] px-6 py-3 font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-[#050507] hover:bg-[#FF4D29] transition-colors"
                  >
                    Back to Portfolio
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="pt-6 space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <label className="block space-y-2">
                      <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#ABA69E]">
                        Your Name
                      </span>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Aarav Mehta"
                        className="w-full rounded-xl bg-[#060609] border border-white/15 px-4 py-3 text-[14px] text-[#FAF8F4] placeholder:text-[#66625B] focus:outline-none focus:border-[#FF4D29]"
                      />
                    </label>

                    <label className="block space-y-2">
                      <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#ABA69E]">
                        Email
                      </span>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@brand.com"
                        className="w-full rounded-xl bg-[#060609] border border-white/15 px-4 py-3 text-[14px] text-[#FAF8F4] placeholder:text-[#66625B] focus:outline-none focus:border-[#FF4D29]"
                      />
                    </label>
                  </div>

                  <div className="space-y-2">
                    <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#ABA69E]">
                      What do you need?
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {['3D Website', 'AI Agent / Automation', 'Video Editing', 'Full Package'].map(
                        (item) => (
                          <button
                            key={item}
                            type="button"
                            onClick={() => setScope(item)}
                            className={`px-3.5 py-2 rounded-full font-mono text-[10px] uppercase tracking-[0.15em] border transition-colors ${
                              scope === item
                                ? 'bg-[#FF4D29] text-[#050507] border-[#FF4D29] font-medium'
                                : 'border-white/15 text-[#ABA69E] hover:border-white/40'
                            }`}
                          >
                            {item}
                          </button>
                        )
                      )}
                    </div>
                  </div>

                  <label className="block space-y-2">
                    <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#ABA69E]">
                      Project Summary
                    </span>
                    <textarea
                      rows={4}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Share your vision, timeline, or links..."
                      className="w-full resize-none rounded-xl bg-[#060609] border border-white/15 px-4 py-3 text-[14px] text-[#FAF8F4] placeholder:text-[#66625B] focus:outline-none focus:border-[#FF4D29]"
                    />
                  </label>

                  {submitError && (
                    <div className="rounded-xl border border-[#FF4D29]/40 bg-[#FF4D29]/10 px-4 py-3 text-[13px] text-[#FAF8F4] space-y-2.5">
                      <p className="text-[#FFD6CD] leading-relaxed">{submitError}</p>
                      <div className="flex flex-wrap items-center gap-4">
                        <a
                          href={gmailFallback}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#FF4D29] hover:underline"
                        >
                          <span>Send via Gmail</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                        <a
                          href={mailtoFallback}
                          className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#FAF8F4]/75 hover:text-[#FAF8F4] hover:underline"
                        >
                          <span>Open Email App</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={sending}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#FAF8F4] py-3.5 font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-[#050507] hover:bg-[#FF4D29] disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
                  >
                    <span>{sending ? 'Sending Brief...' : 'Send Project Brief'}</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>

                  <p className="text-center font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/35">
                    Delivers directly to {PROFILE.email}
                  </p>
                </form>
              )}
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
