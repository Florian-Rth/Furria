import { useEffect, useState } from 'react';
import { useFilmSnapshot } from '../../../../hooks/use-film-snapshot';
import { PIN_CHAPTERS } from '../../../../pin-chapters';
import type { PinFallbackStillImage } from '../../../../pin-fallback-stills';
import { PIN_FALLBACK_STILLS } from '../../../../pin-fallback-stills';
import type { PinSectionId } from '../../../../pin-sections';
import { usePinExperience } from './pin-experience-context';

export type PinStillState = 'current' | 'previous';

export interface PinStillView {
  src: string;
  image: { src: string };
  aspectRatio: string;
  state: PinStillState;
}

const OPENING_STILL: PinFallbackStillImage = PIN_FALLBACK_STILLS.opening ?? {
  src: '',
  aspectRatio: '1 / 1',
};

const stillOf = (section: PinSectionId | null, chapter: number): PinFallbackStillImage => {
  const chapterSection = PIN_CHAPTERS[chapter]?.stillSection ?? 'opening';
  const own = section === null ? undefined : PIN_FALLBACK_STILLS[section];
  return own ?? PIN_FALLBACK_STILLS[chapterSection] ?? OPENING_STILL;
};

const viewOf = (still: PinFallbackStillImage, state: PinStillState): PinStillView => ({
  src: still.src,
  image: { src: still.src },
  aspectRatio: still.aspectRatio,
  state,
});

export const usePinStills = (): readonly PinStillView[] => {
  const { engine } = usePinExperience();
  const film = useFilmSnapshot(engine);
  const still = stillOf(film.section, film.chapter);
  const [shown, setShown] = useState<{
    current: PinFallbackStillImage;
    previous: PinFallbackStillImage | null;
  }>({ current: still, previous: null });
  if (shown.current.src !== still.src) {
    setShown({ current: still, previous: shown.current });
  }
  useEffect(() => engine.mountStills(), [engine]);
  const previous: readonly PinStillView[] =
    shown.previous === null || shown.previous.src === shown.current.src
      ? []
      : [viewOf(shown.previous, 'previous')];
  return [...previous, viewOf(shown.current, 'current')];
};
