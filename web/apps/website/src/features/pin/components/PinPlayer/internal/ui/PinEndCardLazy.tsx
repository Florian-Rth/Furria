import type { FC, ReactNode } from 'react';
import { useFilmPlayer } from '../logic/film-player-context';
import { loadEndCard } from '../logic/film-player-loaders';
import { useLoadedPart } from '../logic/use-loaded-part';

interface PinEndCardLazyProps {
  specs: ReactNode;
  home: ReactNode;
  replay?: boolean;
}

export const PinEndCardLazy: FC<PinEndCardLazyProps> = (props) => {
  const { revealed, snapshot } = useFilmPlayer();
  const part = useLoadedPart(loadEndCard, revealed && snapshot.atEnd);
  if (part === null || !revealed) {
    return null;
  }
  const { PinEndCard } = part;

  return <PinEndCard {...props} />;
};
