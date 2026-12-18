import type { FC } from 'react';
import { useFilmPlayer } from '../logic/film-player-context';
import { loadPillGate } from '../logic/film-player-loaders';
import { useLoadedPart } from '../logic/use-loaded-part';

export const PinPillGateLazy: FC = () => {
  const { revealed } = useFilmPlayer();
  const part = useLoadedPart(loadPillGate, revealed);
  if (part === null) {
    return null;
  }
  const { PinPillGate } = part;

  return <PinPillGate />;
};
