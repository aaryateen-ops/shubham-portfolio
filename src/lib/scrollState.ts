/**
 * Shared mutable scroll & pointer state bridged between Lenis / GSAP ScrollTrigger
 * and the React Three Fiber render loop (zero React re-renders per frame).
 */
export const scrollState = {
  /** Normalized scroll progress [0..1] across the entire document */
  progress: 0,
  /** Normalized scroll progress [0..1] strictly inside the sticky Hero portal */
  heroProgress: 0,
  /** Smoothed scroll velocity for subtle kinetic distortion */
  velocity: 0,
  /** Normalized pointer position [-1..1] */
  pointerX: 0,
  pointerY: 0,
  /** Active chapter index derived from scroll position */
  chapter: 0,
  /** Set true once preloader curtain finishes */
  ready: false,
  /** Active hovered capability accent intensity [0..1] */
  accentBoost: 0,
};

export interface CursorState {
  label: string;
  mode: 'default' | 'pointer' | 'label' | 'hidden';
}

export const cursorBus = {
  listeners: new Set<(state: CursorState) => void>(),
  state: { label: '', mode: 'default' } as CursorState,
  set(next: CursorState) {
    this.state = next;
    this.listeners.forEach((fn) => fn(next));
  },
  reset() {
    this.set({ label: '', mode: 'default' });
  },
};
