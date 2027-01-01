import { useEffect } from 'react';
import { scrollState } from '../lib/scrollState';

/**
 * Zero-jank global motion engine:
 * 1) Caches [data-velocity-skew] elements & skips DOM writes completely when idle.
 * 2) Reveals [data-reveal-headline] elements reliably via IO + throttled scroll geometry check.
 */
export function KineticEffects() {
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      document.querySelectorAll<HTMLElement>('[data-reveal-headline]').forEach((el) => {
        el.classList.add('is-revealed');
      });
      return;
    }

    // 1) Cached scroll-velocity skew loop (writes ONLY when moving!)
    let skewNodes: HTMLElement[] = Array.from(
      document.querySelectorAll<HTMLElement>('[data-velocity-skew]')
    );
    let smoothedVel = 0;
    let lastWritten = 0;
    let raf = 0;

    const tick = () => {
      const target = Math.max(-1.8, Math.min(1.8, scrollState.velocity * 0.038));
      smoothedVel += (target - smoothedVel) * 0.14;
      const rounded = Math.abs(smoothedVel) < 0.025 ? 0 : Math.round(smoothedVel * 100) / 100;

      if (rounded !== lastWritten) {
        lastWritten = rounded;
        const css = rounded === 0 ? '' : `skewY(${rounded}deg)`;
        for (let i = 0; i < skewNodes.length; i++) {
          skewNodes[i].style.transform = css;
        }
      }

      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    // 2) Bulletproof masked headline reveal (rAF-throttled scroll check + threshold:0 IO)
    let scrollRaf = 0;
    const revealVisible = () => {
      scrollRaf = 0;
      const vh = window.innerHeight || 900;
      const pending = document.querySelectorAll<HTMLElement>(
        '[data-reveal-headline]:not(.is-revealed)'
      );
      for (let i = 0; i < pending.length; i++) {
        const el = pending[i];
        const rect = el.getBoundingClientRect();
        if (rect.top < vh * 0.96 && (rect.height > 0 || rect.width > 0)) {
          el.classList.add('is-revealed');
        }
      }
    };

    const scheduleReveal = () => {
      if (!scrollRaf) {
        scrollRaf = requestAnimationFrame(revealVisible);
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        for (let i = 0; i < entries.length; i++) {
          const entry = entries[i];
          if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight * 0.96) {
            entry.target.classList.add('is-revealed');
            io.unobserve(entry.target);
          }
        }
      },
      { threshold: 0, rootMargin: '0px 0px -2% 0px' }
    );

    const observeAll = () => {
      skewNodes = Array.from(document.querySelectorAll<HTMLElement>('[data-velocity-skew]'));
      document
        .querySelectorAll<HTMLElement>('[data-reveal-headline]:not(.is-revealed)')
        .forEach((el) => {
          io.observe(el);
        });
      scheduleReveal();
    };

    observeAll();

    window.addEventListener('scroll', scheduleReveal, { passive: true });
    window.addEventListener('resize', scheduleReveal, { passive: true });

    const mo = new MutationObserver(observeAll);
    mo.observe(document.body, { childList: true, subtree: true });

    const sweep1 = window.setTimeout(scheduleReveal, 400);
    const sweep2 = window.setTimeout(scheduleReveal, 1200);

    return () => {
      cancelAnimationFrame(raf);
      if (scrollRaf) cancelAnimationFrame(scrollRaf);
      window.removeEventListener('scroll', scheduleReveal);
      window.removeEventListener('resize', scheduleReveal);
      window.clearTimeout(sweep1);
      window.clearTimeout(sweep2);
      io.disconnect();
      mo.disconnect();
      for (let i = 0; i < skewNodes.length; i++) {
        skewNodes[i].style.transform = '';
      }
    };
  }, []);

  return null;
}
