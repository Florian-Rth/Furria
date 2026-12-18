import type { RefCallback } from 'react';
import { useState } from 'react';
import type { PinChromeEdge } from '../../../../engine/pin-engine';
import { useFilmPlayer } from './film-player-context';

export const useChromeHeight = (edge: PinChromeEdge): RefCallback<HTMLElement> => {
  const { film } = useFilmPlayer();
  const [ref] = useState(
    (): RefCallback<HTMLElement> => (element) => {
      if (element === null) {
        return undefined;
      }
      const write = (): void => {
        film.setChromeHeight(edge, Math.round(element.getBoundingClientRect().height));
      };
      const observer = new ResizeObserver(write);
      observer.observe(element);
      write();
      return () => {
        observer.disconnect();
      };
    },
  );
  return ref;
};
