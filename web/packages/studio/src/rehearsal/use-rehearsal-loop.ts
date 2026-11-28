import { useReducedMotion } from 'motion/react';
import { useEffect, useState } from 'react';

const FRAME_MS = 3200;

export interface RehearsalLoop {
  index: number;
  playable: boolean;
  playing: boolean;
  toggle: () => void;
}

export const useRehearsalLoop = (frames: number): RehearsalLoop => {
  const reducedMotion = useReducedMotion() ?? false;
  const [tick, setTick] = useState(0);
  const [chosen, setChosen] = useState<boolean | null>(null);
  const playable = frames > 1;
  const playing = playable && (chosen ?? !reducedMotion);

  useEffect(() => {
    if (!playing) {
      return undefined;
    }

    const timer = window.setInterval(() => {
      setTick((current) => current + 1);
    }, FRAME_MS);

    return () => {
      window.clearInterval(timer);
    };
  }, [playing]);

  return {
    index: frames === 0 ? 0 : tick % frames,
    playable,
    playing,
    toggle: () => {
      setChosen(!playing);
    },
  };
};
