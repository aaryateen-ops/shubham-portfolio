import { useEffect, useRef, useState, MouseEvent } from 'react';
import { createPortal } from 'react-dom';
import { Play, Pause, Volume2, VolumeX, Maximize2, X } from 'lucide-react';
import { cursorBus } from '../lib/scrollState';
import { Magnetic } from './Magnetic';

/**
 * 05 / REAL FEATURED AI EDIT — BMW M4 · REDLINE V15 (9:16 Vertical Cinema Reel)
 * Rendered via HyperFrames & Shubham's AI-assisted editing pipeline.
 * Plays smoothly muted in-page inside a 3D mouse-tilting cinema frame;
 * click to open full-sound cinema modal!
 */
export function Showreel() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const modalVideoRef = useRef<HTMLVideoElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);
  const sheenRef = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().catch(() => {});
      setIsPlaying(true);
    } else {
      v.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = () => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setIsMuted(v.muted);
  };

  const openModal = () => {
    if (videoRef.current) videoRef.current.pause();
    setIsPlaying(false);
    setModalOpen(true);
  };

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    if (tiltRef.current) {
      tiltRef.current.style.transform = `perspective(1200px) rotateY(${nx * 10}deg) rotateX(${-ny * 8}deg) scale(1.02)`;
    }
    if (sheenRef.current) {
      sheenRef.current.style.background = `radial-gradient(360px circle at ${(nx + 0.5) * 100}% ${(ny + 0.5) * 100}%, rgba(255,255,255,0.22), transparent 60%)`;
    }
  };

  const handleMouseLeave = () => {
    cursorBus.reset();
    if (tiltRef.current) {
      tiltRef.current.style.transform = 'perspective(1200px) rotateY(0deg) rotateX(0deg) scale(1)';
    }
  };

  useEffect(() => {
    if (!modalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModalOpen(false);
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [modalOpen]);

  return (
    <>
      <section
        id="reel"
        data-theme="dark"
        className="relative z-20 pt-24 md:pt-36 pb-32 md:pb-44 px-5 md:px-10 bg-[#050507] text-[#FAF8F4] rounded-t-[36px] md:rounded-t-[52px] -mt-[38px] md:-mt-[54px] shadow-[0_-30px_90px_rgba(0,0,0,0.4)] overflow-hidden"
      >
        {/* Subtle warm amber-yellow automotive ambient glow behind the BMW reel */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-[-8%] top-1/2 -translate-y-1/2 w-[620px] h-[620px] rounded-full bg-[radial-gradient(circle,rgba(245,180,24,0.16),transparent_65%)] blur-3xl"
        />

        <div className="relative z-10 max-w-[1680px] mx-auto">
          <div className="border-t border-white/12 pt-7 mb-14 flex flex-wrap items-center justify-between gap-4 font-mono text-[10.5px] uppercase tracking-[0.2em] text-[#ABA69E]">
            <span className="inline-flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#FF4D29] animate-pulse" />
              05 / Featured AI Video Edit · Real Work
            </span>
            <span className="text-[#F5B418]">HyperFrames Render · 1080×1920 · 26.6s</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            {/* LEFT — Editorial Story & Real Controls */}
            <div className="lg:col-span-7 space-y-8">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#F5B418] mb-3">
                  BMW M4 Competition · AI Edit Showcase
                </p>
                <h2
                  data-reveal-headline
                  data-velocity-skew
                  className="font-poster uppercase text-[clamp(3.2rem,7.8vw,7rem)] leading-[0.86] text-[#FAF8F4]"
                >
                  REDLINE
                  <span className="block font-serif italic font-normal lowercase text-[#FF4D29] text-[0.86em] mt-1">
                    version 15.
                  </span>
                </h2>
              </div>

              <p className="text-[16px] md:text-[17px] leading-[1.68] text-[#C4BFB7] max-w-[52ch]">
                Real vertical automotive reel edited and rendered programmatically through{' '}
                <span className="text-[#FAF8F4] font-medium">HyperFrames</span> &amp; my AI-assisted pacing workflow — tight beat-synced cuts, crisp kinetic rhythm, automotive color punch, and sound-driven transitions built for Reels &amp; Shorts retention.
              </p>

              {/* Spec Strip */}
              <div className="grid grid-cols-3 gap-5 border-y border-white/12 py-6 max-w-lg">
                <div>
                  <div className="font-display text-2xl md:text-3xl font-semibold text-[#FAF8F4] tabular-nums">
                    9:16
                  </div>
                  <div className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-[#ABA69E] mt-1">
                    1080×1920
                  </div>
                </div>
                <div>
                  <div className="font-display text-2xl md:text-3xl font-semibold text-[#FAF8F4] tabular-nums">
                    26.6s
                  </div>
                  <div className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-[#ABA69E] mt-1">
                    30fps Cut
                  </div>
                </div>
                <div>
                  <div className="font-display text-2xl md:text-3xl font-semibold text-[#F5B418] tabular-nums">
                    V15
                  </div>
                  <div className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-[#ABA69E] mt-1">
                    Final Master
                  </div>
                </div>
              </div>

              {/* Tags */}
              <div className="flex flex-wrap gap-2">
                {['HyperFrames', 'AI Video Pipeline', 'Beat-Sync Edit', 'Color Grade', 'Vertical Reel'].map(
                  (tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#FAF8F4]/85"
                    >
                      {tag}
                    </span>
                  )
                )}
              </div>

              {/* Inline Playback Actions */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Magnetic strength={0.28}>
                  <button
                    type="button"
                    onClick={openModal}
                    onMouseEnter={() => cursorBus.set({ label: 'FULL', mode: 'label' })}
                    onMouseLeave={() => cursorBus.reset()}
                    className="inline-flex items-center gap-2.5 rounded-full bg-[#FF4D29] px-6 py-3.5 font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#050507] hover:bg-[#FAF8F4] transition-colors"
                  >
                    <Maximize2 className="w-4 h-4" />
                    <span>Watch with Sound</span>
                  </button>
                </Magnetic>

                <button
                  type="button"
                  onClick={togglePlay}
                  onMouseEnter={() => cursorBus.set({ label: '', mode: 'pointer' })}
                  onMouseLeave={() => cursorBus.reset()}
                  className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.04] px-5 py-3.5 font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#FAF8F4] hover:border-white/50 transition-colors"
                >
                  {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  <span>{isPlaying ? 'Pause' : 'Play'}</span>
                </button>

                <button
                  type="button"
                  onClick={toggleMute}
                  onMouseEnter={() => cursorBus.set({ label: '', mode: 'pointer' })}
                  onMouseLeave={() => cursorBus.reset()}
                  className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.04] px-5 py-3.5 font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#FAF8F4] hover:border-white/50 transition-colors"
                >
                  {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-[#F5B418]" />}
                  <span>{isMuted ? 'Unmute' : 'Muted'}</span>
                </button>
              </div>
            </div>

            {/* RIGHT — Sleek 3D-Tilt 9:16 Vertical Cinema Player */}
            <div className="lg:col-span-5 flex justify-center lg:justify-end">
              <div
                ref={tiltRef}
                onMouseMove={handleMouseMove}
                onMouseEnter={() => cursorBus.set({ label: 'SOUND', mode: 'label' })}
                onMouseLeave={handleMouseLeave}
                onClick={openModal}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    openModal();
                  }
                }}
                className="no-invert group relative w-full max-w-[360px] aspect-[9/16] rounded-[34px] overflow-hidden border border-white/15 bg-[#0A0A0F] shadow-[0_40px_110px_-24px_rgba(245,180,24,0.22)] transition-transform duration-300 ease-out cursor-pointer"
              >
                <video
                  ref={videoRef}
                  src="/videos/bmw-m4-redline.mp4"
                  poster="/images/bmw-redline-poster.webp"
                  autoPlay
                  loop
                  muted={isMuted}
                  playsInline
                  preload="metadata"
                  className="w-full h-full object-cover"
                />

                {/* Glossy light reflection sweep */}
                <div
                  ref={sheenRef}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                />

                {/* Crisp minimalist corner overlay */}
                <div className="pointer-events-none absolute top-4 left-4 right-4 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.18em] text-white/90">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-black/55 backdrop-blur-md px-2.5 py-1 border border-white/15">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#FF4D29] animate-pulse" />
                    LIVE REEL
                  </span>
                  <span className="rounded-full bg-black/55 backdrop-blur-md px-2.5 py-1 border border-white/15">
                    00:26
                  </span>
                </div>

                <div className="pointer-events-none absolute bottom-4 inset-x-4 flex items-center justify-between rounded-2xl bg-black/60 backdrop-blur-md border border-white/12 px-4 py-2.5 opacity-95 group-hover:opacity-100 transition-opacity">
                  <div>
                    <span className="block font-display text-sm font-semibold text-white">
                      BMW M4 · REDLINE V15
                    </span>
                    <span className="block font-mono text-[8.5px] uppercase tracking-[0.16em] text-[#F5B418]">
                      Tap for fullscreen &amp; audio
                    </span>
                  </div>
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FF4D29] text-[#050507]">
                    <Play className="w-3.5 h-3.5 ml-0.5 fill-current" />
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Fullscreen Sound Cinema Modal */}
      {modalOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-[200] flex items-center justify-center p-4 md:p-8 bg-[#050507]/95 backdrop-blur-md"
            role="dialog"
            aria-modal="true"
            aria-label="BMW M4 Redline V15 fullscreen reel"
            onClick={() => setModalOpen(false)}
          >
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              aria-label="Close video"
              className="fixed top-5 right-5 z-10 h-11 w-11 rounded-full border border-white/25 bg-black/60 flex items-center justify-center text-[#FAF8F4] hover:bg-[#FF4D29] hover:border-[#FF4D29] hover:text-[#050507] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div
              className="relative h-[86vh] max-h-[820px] aspect-[9/16] rounded-[28px] overflow-hidden border border-white/15 bg-black shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <video
                ref={modalVideoRef}
                src="/videos/bmw-m4-redline.mp4"
                poster="/images/bmw-redline-poster.webp"
                controls
                autoPlay
                playsInline
                className="no-invert w-full h-full object-contain bg-black"
              />
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
