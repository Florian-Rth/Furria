import type { RefCallback } from 'react';
import { useState } from 'react';
import { useFilmPlayer } from './film-player-context';

export const useFilmText = (key: string): RefCallback<HTMLElement> => {
  const { film } = useFilmPlayer();
  const [ref] = useState(
    (): RefCallback<HTMLElement> => (element) =>
      element === null ? undefined : film.registerText(key, element),
  );
  return ref;
};
