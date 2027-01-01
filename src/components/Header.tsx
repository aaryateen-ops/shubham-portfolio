import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Home, Moon, Sun, Menu, X, ArrowUpRight, Volume2, VolumeX } from 'lucide-react';
import { cursorBus } from '../lib/scrollState';
import { microSound } from '../lib/sound';
import { Magnetic } from './Magnetic';
import { PROFILE } from '../data/portfolio';

const MENU_ITEMS = [
  { num: '01', label: 'Home', desc: 'Cascade Showcase', href: '#hero' },
  { num: '02', label: 'Side-Swipe Work', desc: 'RGB Liquid Carousel', href: '#work' },
  { num: '03', label: 'AI Rotary Dial', desc: 'Lens-Warped Flagship Wheel', href: '#dial' },
  { num: '04', label: 'Focus & Bio', desc: 'Scroll-Illuminated Craft', href: '#about' },
  { num: '05', label: '34-Tool Stack', desc: '4-Layer Agent Architecture', href: '#stack' },
  { num: '06', label: 'Motion Reel', desc: 'Cinema Shutter Preview', href: '#reel' },
  { num: '07', label: 'Gallery', desc: 'Exhibition & Archival Prints', href: '#gallery' },
  { num: '08', label: 'Contact', desc: 'Start a Build / Inquiry', href: '#contact' },
];

/**
 * Floating minimal top-center pill dock inspired by adamperlis.com
 * + live theme invert toggle inspired by vyashin.com
 * + rounded fullscreen menu overlay!
 */
export function Header({
  onScrollTo,
  onOpenContact,
}: {
  onScrollTo: (href: string) => void;
  onOpenContact: () => void;
}) {
  const [onLight, setOnLight] = useState(false);
  const [inverted, setInverted] = useState(false);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('#hero');
  const [soundOn, setSoundOn] = useState(() => microSound.isEnabled());
  const [istTime, setIstTime] = useState(() =>
    new Intl.DateTimeFormat('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZone: 'Asia/Kolkata',
    }).format(new Date())
  );

  useEffect(() => {
    const updateClock = () => {
      setIstTime(
        new Intl.DateTimeFormat('en-GB', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
          timeZone: 'Asia/Kolkata',
        }).format(new Date())
      );
    };
    const timer = window.setInterval(updateClock, 15000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    let rafId = 0;
    const sectionIds = ['hero', 'work', 'dial', 'about', 'stack', 'reel', 'gallery', 'process', 'contact'];

    const update = () => {
      rafId = 0;
      const y = window.scrollY;
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const p = Math.min(1, Math.max(0, y / max));

      // Update slim top progress bar directly via DOM ref (zero React re-render!)
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${p})`;
      }

      const themed = document.querySelectorAll<HTMLElement>('[data-theme]');
      let activeTheme = 'dark';
      const probeY = y + 52;
      for (let i = 0; i < themed.length; i++) {
        const el = themed[i];
        const rect = el.getBoundingClientRect();
        const top = rect.top + y;
        const bottom = top + rect.height;
        if (probeY >= top && probeY < bottom) {
          activeTheme = el.dataset.theme ?? 'dark';
          break;
        }
      }
      const nextLight = activeTheme === 'light';
      setOnLight((prev) => (prev === nextLight ? prev : nextLight));

      const viewProbe = y + window.innerHeight * 0.35;
      let current = '#hero';
      for (let i = 0; i < sectionIds.length; i++) {
        const id = sectionIds[i];
        const el = document.getElementById(id);
        if (el) {
          const top = el.getBoundingClientRect().top + y;
          if (viewProbe >= top) current = `#${id}`;
        }
      }
      setActiveSection((prev) => (prev === current ? prev : current));
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(update);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    update();
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('theme-invert', inverted);
  }, [inverted]);

  useEffect(() => microSound.subscribe(setSoundOn), []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  const handleNav = (href: string) => {
    microSound.playClick(560);
    setMenuOpen(false);
    onScrollTo(href);
  };

  return (
    <>
      {/* Top slim progress hairline */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-[2px] z-[90] pointer-events-none"
      >
        <div
          ref={progressBarRef}
          className="h-full bg-[#FF4D29] origin-left will-change-transform"
          style={{ transform: 'scaleX(0)' }}
        />
      </div>

      {/* Left corner minimal live studio clock */}
      <button
        type="button"
        onClick={() => handleNav('#hero')}
        title="Back to top · Varanasi, India (IST)"
        onMouseEnter={() => cursorBus.set({ label: '', mode: 'pointer' })}
        onMouseLeave={() => cursorBus.reset()}
        className={`fixed top-5 left-5 md:left-8 z-[80] hidden sm:inline-flex items-center gap-2 rounded-full px-3.5 py-2 backdrop-blur-xl border transition-all duration-300 ${
          onLight !== inverted
            ? 'bg-white/90 border-black/10 text-[#0A0A0D]'
            : 'bg-[#0C0C10]/85 border-white/15 text-[#FAF8F4]'
        }`}
      >
        <span className="h-1.5 w-1.5 rounded-full bg-[#FF4D29]" />
        <span className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] tabular-nums opacity-85">
          VNS · {istTime} IST
        </span>
      </button>

      {/* Center floating pill dock (Adam Perlis signature chrome!) */}
      <nav
        aria-label="Floating navigation"
        className={`fixed top-4 md:top-5 left-1/2 -translate-x-1/2 z-[80] flex items-center gap-1 rounded-full p-1.5 backdrop-blur-2xl border shadow-[0_14px_40px_-14px_rgba(0,0,0,0.45)] transition-all duration-300 ${
          onLight !== inverted
            ? 'bg-white/95 border-black/10 text-[#0A0A0D]'
            : 'bg-[#111116]/90 border-white/15 text-[#FAF8F4]'
        }`}
      >
        <button
          type="button"
          onClick={() => handleNav('#hero')}
          aria-label="Home"
          onMouseEnter={() => {
            microSound.playHover();
            cursorBus.set({ label: '', mode: 'pointer' });
          }}
          onMouseLeave={() => cursorBus.reset()}
          className={`flex h-9 w-9 items-center justify-center rounded-full transition-all duration-300 ${
            activeSection === '#hero'
              ? 'bg-[#FF4D29] text-[#050507]'
              : onLight !== inverted
              ? 'hover:bg-black/8'
              : 'hover:bg-white/12'
          }`}
        >
          <Home className="w-4 h-4" />
        </button>

        {[
          { label: 'Work', href: '#work', matches: ['#work'] },
          { label: 'AI Dial', href: '#dial', matches: ['#dial'] },
          { label: 'Stack', href: '#stack', matches: ['#stack', '#reel', '#gallery', '#process'] },
        ].map((nav) => {
          const isActive = nav.matches.includes(activeSection);
          return (
            <button
              key={nav.href}
              type="button"
              onClick={() => handleNav(nav.href)}
              onMouseEnter={() => {
                microSound.playHover();
                cursorBus.set({ label: '', mode: 'pointer' });
              }}
              onMouseLeave={() => cursorBus.reset()}
              className={`relative hidden md:inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 font-mono text-[10px] uppercase tracking-[0.16em] transition-all duration-300 ${
                isActive
                  ? onLight !== inverted
                    ? 'bg-[#0A0A0D]/10 text-[#0A0A0D] font-medium'
                    : 'bg-white/14 text-[#FAF8F4] font-medium'
                  : onLight !== inverted
                  ? 'hover:bg-black/8 opacity-75 hover:opacity-100'
                  : 'hover:bg-white/12 opacity-75 hover:opacity-100'
              }`}
            >
              {isActive && (
                <span className="h-1.5 w-1.5 rounded-full bg-[#FF4D29] shrink-0" />
              )}
              <span>{nav.label}</span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => microSound.toggle()}
          aria-label={soundOn ? 'Mute tactile UI sounds' : 'Enable tactile UI sounds'}
          title={soundOn ? 'Sound On (Click to mute)' : 'Sound Off (Click for micro-SFX)'}
          onMouseEnter={() => cursorBus.set({ label: '', mode: 'pointer' })}
          onMouseLeave={() => cursorBus.reset()}
          className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors ${
            soundOn
              ? 'text-[#FF4D29] bg-[#FF4D29]/12'
              : onLight !== inverted
              ? 'hover:bg-black/8 opacity-70 hover:opacity-100'
              : 'hover:bg-white/12 opacity-70 hover:opacity-100'
          }`}
        >
          {soundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
        </button>

        <button
          type="button"
          onClick={() => {
            microSound.playClick(460);
            setInverted((v) => !v);
          }}
          aria-label="Toggle Dark / Light Invert Theme"
          title="Invert Theme"
          onMouseEnter={() => cursorBus.set({ label: '', mode: 'pointer' })}
          onMouseLeave={() => cursorBus.reset()}
          className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors ${
            onLight !== inverted ? 'hover:bg-black/8' : 'hover:bg-white/12'
          }`}
        >
          {inverted ? <Sun className="w-4 h-4 text-[#FF4D29]" /> : <Moon className="w-4 h-4" />}
        </button>

        <button
          type="button"
          onClick={() => setMenuOpen((v) => !v)}
          aria-label="Open Navigation Menu"
          onMouseEnter={() => cursorBus.set({ label: '', mode: 'pointer' })}
          onMouseLeave={() => cursorBus.reset()}
          className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors ${
            onLight !== inverted
              ? 'bg-[#0A0A0D] text-[#FAF8F4] hover:bg-[#FF4D29]'
              : 'bg-[#FAF8F4] text-[#050507] hover:bg-[#FF4D29]'
          }`}
        >
          {menuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
        </button>
      </nav>

      {/* Right corner crisp CTA pill with magnetic pull */}
      <div className="fixed top-5 right-5 md:right-8 z-[80] hidden sm:block">
        <Magnetic strength={0.32}>
          <button
            type="button"
            onClick={() => {
              microSound.playClick(580);
              onOpenContact();
            }}
            onMouseEnter={() => {
              microSound.playHover();
              cursorBus.set({ label: '', mode: 'pointer' });
            }}
            onMouseLeave={() => cursorBus.reset()}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 font-mono text-[10px] font-medium uppercase tracking-[0.16em] backdrop-blur-xl transition-colors duration-300 ${
              onLight !== inverted
                ? 'bg-[#0A0A0D] text-[#FAF8F4] hover:bg-[#FF4D29]'
                : 'bg-[#FAF8F4] text-[#050507] hover:bg-[#FF4D29]'
            }`}
          >
            <span>Let&apos;s Talk</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </Magnetic>
      </div>

      {/* Fullscreen rounded-card Menu Overlay (Adam Perlis vibe) */}
      {menuOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-[190] bg-[#050507]/72 backdrop-blur-xl flex items-center justify-center p-4 md:p-8"
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation menu"
            onClick={() => setMenuOpen(false)}
          >
            <div
              data-lenis-prevent
              className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-[32px] bg-[#F7F6F2] text-[#0A0A0D] p-6 sm:p-10 md:p-12 shadow-[0_40px_120px_rgba(0,0,0,0.55)]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between pb-6 border-b border-black/10">
                <div className="flex items-center gap-2.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#FF4D29]" />
                  <span className="font-display font-semibold text-lg tracking-[-0.02em]">
                    {PROFILE.fullName}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Close menu"
                  className="h-10 w-10 rounded-full border border-black/15 flex items-center justify-center hover:bg-[#0A0A0D] hover:text-white transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-1 py-6">
                {MENU_ITEMS.map((item) => (
                  <button
                    key={item.num}
                    type="button"
                    onClick={() => handleNav(item.href)}
                    className="group flex items-baseline justify-between gap-4 py-4 border-b border-black/10 text-left transition-all hover:pl-2"
                  >
                    <div className="flex items-baseline gap-4">
                      <span className="font-mono text-[11px] text-[#FF4D29] font-medium">
                        {item.num}
                      </span>
                      <div>
                        <span className="block font-display text-2xl sm:text-3xl font-medium tracking-[-0.03em] text-[#0A0A0D] group-hover:text-[#FF4D29] transition-colors">
                          {item.label}
                        </span>
                        <span className="block font-mono text-[9.5px] uppercase tracking-[0.14em] text-black/45 mt-0.5">
                          {item.desc}
                        </span>
                      </div>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-black/30 group-hover:text-[#FF4D29] transition-colors shrink-0" />
                  </button>
                ))}
              </div>

              <div className="pt-6 flex flex-wrap items-center justify-between gap-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-black/50">
                  {PROFILE.location} · {PROFILE.email}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenContact();
                  }}
                  className="inline-flex items-center gap-2 rounded-full bg-[#0A0A0D] px-6 py-3 font-mono text-[10.5px] font-medium uppercase tracking-[0.16em] text-white hover:bg-[#FF4D29] transition-colors"
                >
                  <span>Start a Project</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
