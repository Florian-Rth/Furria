import type { FC } from 'react';
import { useFilmPlayer } from '../logic/film-player-context';
import { loadPauseSheet } from '../logic/film-player-loaders';
import { useLoadedPart } from '../logic/use-loaded-part';

export const PinPauseSheetLazy: FC = () => {
  const { revealed, sheets } = useFilmPlayer();
  const part = useLoadedPart(loadPauseSheet, revealed && sheets.pause);
  if (part === null || !revealed) {
    return null;
  }
  const { PinPauseSheet } = part;

  return <PinPauseSheet />;
};
