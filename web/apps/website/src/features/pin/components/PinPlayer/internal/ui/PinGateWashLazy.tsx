import type { FC } from 'react';
import { useFilmPlayer } from '../logic/film-player-context';
import { loadGateWash } from '../logic/film-player-loaders';
import { useLoadedPart } from '../logic/use-loaded-part';

export const PinGateWashLazy: FC = () => {
  const { revealed } = useFilmPlayer();
  const part = useLoadedPart(loadGateWash, revealed);
  if (part === null) {
    return null;
  }
  const { PinGateWash } = part;

  return <PinGateWash />;
};
