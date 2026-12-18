import { PIN_CHAPTERS } from '../../../../pin-chapters';
import type { PinFallbackStillImage } from '../../../../pin-fallback-stills';
import { PIN_FALLBACK_STILLS } from '../../../../pin-fallback-stills';
import { useFilmPlayer } from './film-player-context';

export type FilmChapterState = 'current' | 'seen' | 'ahead';

export interface FilmChapterRow {
  key: string;
  number: string;
  name: string;
  still: PinFallbackStillImage | null;
  state: FilmChapterState;
  onChoose: () => void;
}

export interface FilmChapterSheet {
  open: boolean;
  rows: readonly FilmChapterRow[];
  onClose: () => void;
  onEnd: () => void;
}

const seenIn = (seen: number, index: number): boolean => (seen & (1 << index)) !== 0;

const stateOf = (index: number, current: number | null, seen: number): FilmChapterState => {
  if (index === current) {
    return 'current';
  }
  return seenIn(seen, index) ? 'seen' : 'ahead';
};

export const useFilmChapters = (): FilmChapterSheet => {
  const { snapshot, sheets } = useFilmPlayer();
  const playing = snapshot.mode !== 'ready' && !snapshot.atEnd;
  const current = playing ? snapshot.chapter : null;
  const rows = PIN_CHAPTERS.map((chapter, index) => {
    const state = stateOf(index, current, snapshot.seen);
    return {
      key: chapter.id,
      number: String(index + 1),
      name: chapter.name,
      still: PIN_FALLBACK_STILLS[chapter.stillSection] ?? null,
      state,
      onChoose: () => {
        sheets.chooseChapter(index);
      },
    };
  });
  return { open: sheets.chapters, rows, onClose: sheets.closeChapters, onEnd: sheets.toEnd };
};
