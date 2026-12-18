import type { PinSectionId } from '../../pin-sections';
import { PIN_SECTIONS } from '../../pin-sections';

export interface FilmSample {
  y: number;
  moving: boolean;
  viewportHeight: number;
  progress: ReadonlyMap<PinSectionId, number>;
  scrolled: ReadonlyMap<PinSectionId, number>;
  anchored: ReadonlyMap<PinSectionId, number>;
}

export interface FilmTrack {
  sample: (y: number, moving: boolean, viewportHeight: number) => FilmSample;
}

interface TrackSpan {
  id: PinSectionId;
  top: number;
  length: number;
}

const SPANS: readonly TrackSpan[] = PIN_SECTIONS.reduce<TrackSpan[]>((spans, section) => {
  const previous = spans.at(-1);
  const top = previous === undefined ? 0 : previous.top + previous.length;
  spans.push({ id: section.id, top, length: section.lengthInScreens });
  return spans;
}, []);

const SPAN_OF = new Map(SPANS.map((span) => [span.id, span]));

export const filmYOf = (section: PinSectionId, progress: number): number => {
  const span = SPAN_OF.get(section);
  return span === undefined ? 0 : span.top + progress * span.length;
};

export const createFilmTrack = (): FilmTrack => {
  const progress = new Map<PinSectionId, number>();
  const scrolled = new Map<PinSectionId, number>();
  const anchored = new Map<PinSectionId, number>();
  const sample: FilmSample = {
    y: 0,
    moving: false,
    viewportHeight: 1,
    progress,
    scrolled,
    anchored,
  };

  return {
    sample: (y, moving, viewportHeight) => {
      sample.y = y;
      sample.moving = moving;
      sample.viewportHeight = viewportHeight;
      for (const span of SPANS) {
        const offset = (y - span.top) * viewportHeight;
        progress.set(span.id, (y - span.top) / span.length);
        scrolled.set(span.id, offset);
        anchored.set(span.id, offset);
      }
      return sample;
    },
  };
};
