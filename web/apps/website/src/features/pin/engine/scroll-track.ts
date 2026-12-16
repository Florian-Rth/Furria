import type { PinSectionId } from '../pin-sections';

export interface SectionSpan {
  top: number;
  height: number;
}

export interface ScrollSample {
  y: number;
  settled: boolean;
  viewportHeight: number;
  progress: ReadonlyMap<PinSectionId, number>;
  scrolled: ReadonlyMap<PinSectionId, number>;
  anchored: ReadonlyMap<PinSectionId, number>;
}

export interface ScrollTrack {
  register: (id: PinSectionId, element: HTMLElement) => () => void;
  sample: (dt: number, damped: boolean) => ScrollSample;
  measure: () => void;
  start: () => void;
  stop: () => void;
}

const DAMPING = 14;
const SNAP_PX = 0.5;

export const createScrollTrack = (): ScrollTrack => {
  const elements = new Map<PinSectionId, HTMLElement>();
  const spans = new Map<PinSectionId, SectionSpan>();
  const progress = new Map<PinSectionId, number>();
  const scrolled = new Map<PinSectionId, number>();
  const anchored = new Map<PinSectionId, number>();
  let smoothY = Number.NaN;
  let viewportHeight = window.innerHeight;

  const measure = (): void => {
    const scrollY = window.scrollY;
    viewportHeight = window.innerHeight;
    for (const [id, element] of elements) {
      const rect = element.getBoundingClientRect();
      spans.set(id, { top: rect.top + scrollY, height: Math.max(1, rect.height) });
    }
  };

  let observer: ResizeObserver | null = null;
  const onOrientation = (): void => measure();

  return {
    register: (id, element) => {
      elements.set(id, element);
      observer?.observe(element);
      measure();
      return () => {
        observer?.unobserve(element);
        elements.delete(id);
        spans.delete(id);
        progress.delete(id);
        scrolled.delete(id);
        anchored.delete(id);
      };
    },
    measure,
    sample: (dt, damped) => {
      const y = window.scrollY;
      if (Number.isNaN(smoothY) || !damped) {
        smoothY = y;
      } else {
        smoothY += (y - smoothY) * (1 - Math.exp(-dt * DAMPING));
        if (Math.abs(y - smoothY) < SNAP_PX) {
          smoothY = y;
        }
      }
      for (const [id, span] of spans) {
        progress.set(id, (smoothY - span.top) / span.height);
        scrolled.set(id, smoothY - span.top);
        anchored.set(id, y - span.top);
      }
      return { y: smoothY, settled: smoothY === y, viewportHeight, progress, scrolled, anchored };
    },
    start: () => {
      const next = new ResizeObserver(measure);
      next.observe(document.documentElement);
      for (const element of elements.values()) {
        next.observe(element);
      }
      observer = next;
      window.addEventListener('orientationchange', onOrientation);
      window.addEventListener('resize', onOrientation);
      void document.fonts.ready.then(measure);
      measure();
    },
    stop: () => {
      observer?.disconnect();
      observer = null;
      window.removeEventListener('orientationchange', onOrientation);
      window.removeEventListener('resize', onOrientation);
    },
  };
};
