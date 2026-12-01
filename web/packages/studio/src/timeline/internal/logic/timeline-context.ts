import { createContext, useContext } from 'react';
import type { CentreScrub } from '../../use-centre-scrub';

export interface TimelineState {
  length: number;
  centre: CentreScrub;
}

export const TimelineContext = createContext<TimelineState | null>(null);

export const useTimeline = (): TimelineState => {
  const state = useContext(TimelineContext);

  if (state === null) {
    throw new Error('A timeline layer was rendered outside Timeline.');
  }

  return state;
};
