import { useEffect, useState } from 'react';
import type { PinFilmMode } from '../../../../engine/film/film-store';

const PEEK_MS = 3000;

export const useFilmPeek = (mode: PinFilmMode): boolean => {
  const [peek, setPeek] = useState(false);
  const watching = mode === 'playing' || mode === 'seeking';

  useEffect(() => {
    if (!watching) {
      setPeek(false);
      return undefined;
    }
    let timer = 0;
    const show = (): void => {
      setPeek(true);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        setPeek(false);
      }, PEEK_MS);
    };
    window.addEventListener('pointerdown', show);
    window.addEventListener('keydown', show);
    return () => {
      window.removeEventListener('pointerdown', show);
      window.removeEventListener('keydown', show);
      window.clearTimeout(timer);
    };
  }, [watching]);

  return peek;
};
