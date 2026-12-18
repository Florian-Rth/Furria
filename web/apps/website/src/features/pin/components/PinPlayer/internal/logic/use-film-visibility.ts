import { useEffect, useRef } from 'react';
import type { PinFilmFacet } from '../../../../engine/pin-engine';

export const useFilmVisibility = (film: PinFilmFacet, exploring: boolean): void => {
  const exploringRef = useRef(exploring);

  useEffect(() => {
    exploringRef.current = exploring;
  }, [exploring]);

  useEffect(() => {
    const onVisibility = (): void => {
      if (document.hidden && !exploringRef.current) {
        film.pause();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [film]);
};
