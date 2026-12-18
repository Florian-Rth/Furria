import type { FC } from 'react';
import { useFilmPlayer } from '../logic/film-player-context';
import { loadChapterSheet } from '../logic/film-player-loaders';
import { useLoadedPart } from '../logic/use-loaded-part';

export const PinChapterSheetLazy: FC = () => {
  const { revealed, sheets } = useFilmPlayer();
  const part = useLoadedPart(loadChapterSheet, revealed && sheets.chapters);
  if (part === null || !revealed) {
    return null;
  }
  const { PinChapterSheet } = part;

  return <PinChapterSheet />;
};
