import type { RefCallback } from 'react';
import { useState } from 'react';
import type { PinConsumerVariable } from '../../../../engine/dom-writer';
import { useFilmPlayer } from './film-player-context';

export const useFilmVar = (name: PinConsumerVariable): RefCallback<HTMLElement> => {
  const { film } = useFilmPlayer();
  const [ref] = useState(
    (): RefCallback<HTMLElement> => (element) =>
      element === null ? undefined : film.registerVar(name, element),
  );
  return ref;
};
