import type { RefObject } from 'react';
import { useEffect, useRef } from 'react';
import { useReducedMotion } from '../../internal/use-reduced-motion';

export const useClipLoop = (
  source: string,
  fromSeconds: number,
  toSeconds: number,
): RefObject<HTMLVideoElement | null> => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const still = useReducedMotion();

  useEffect(() => {
    const video = videoRef.current;
    if (video === null) {
      return;
    }
    let frame = 0;
    const restart = (): void => {
      video.currentTime = fromSeconds;
      if (!still) {
        void video.play().catch(() => undefined);
      }
    };
    const watch = (): void => {
      if (video.currentTime >= toSeconds) {
        restart();
      }
      frame = requestAnimationFrame(watch);
    };
    const start = (): void => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(watch);
    };
    const stop = (): void => {
      cancelAnimationFrame(frame);
    };
    restart();
    video.addEventListener('loadedmetadata', restart);
    video.addEventListener('ended', restart);
    video.addEventListener('play', start);
    video.addEventListener('pause', stop);

    return () => {
      stop();
      video.removeEventListener('loadedmetadata', restart);
      video.removeEventListener('ended', restart);
      video.removeEventListener('play', start);
      video.removeEventListener('pause', stop);
      video.pause();
    };
  }, [source, fromSeconds, toSeconds, still]);

  return videoRef;
};
