import type { PinFilmSnapshot } from './engine/film/film-store';
import type { PinFilmCard } from './film/film-types';
import type { PinSectionId } from './pin-sections';

export interface PinFilmCopyModel {
  key: string;
  card: PinFilmCard;
}

const cardKeyOf = (card: PinFilmCard): string =>
  [card.eyebrow, card.headline, card.poster, card.line].join('|');

export const filmCopyOf = (
  film: PinFilmSnapshot,
  section: PinSectionId,
): PinFilmCopyModel | null => {
  if (film.section !== section || film.shotId === null || film.card === null) {
    return null;
  }
  return { key: cardKeyOf(film.card), card: film.card };
};
