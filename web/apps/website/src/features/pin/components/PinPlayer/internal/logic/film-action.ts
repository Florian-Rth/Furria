import type { PinFilmSnapshot } from '../../../../engine/film/film-store';
import type { PinFilmFacet } from '../../../../engine/pin-engine';

export const performFilmAction = (
  film: PinFilmFacet,
  snapshot: PinFilmSnapshot,
  revealed: boolean,
): void => {
  if (!revealed) {
    return;
  }
  switch (snapshot.action) {
    case 'explore':
      film.openExplore();
      return;
    case 'replay':
      film.restart();
      return;
    default:
      film.act();
  }
};
