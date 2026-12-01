import { RehearsalCueLive } from '@furria/studio/RehearsalCueLive';
import type { Practice } from '@furria/studio/use-practice';
import type { StudioPlayback } from '@furria/studio/use-studio-playback';
import type { FC } from 'react';

interface RehearsalPracticeCueProps {
  playback: StudioPlayback;
  practice: Practice;
}

export const RehearsalPracticeCue: FC<RehearsalPracticeCueProps> = ({ playback, practice }) => {
  const ownPath = playback.paths.find((path) => path.spotId === playback.ownSpotId) ?? null;

  if (ownPath === null) {
    return null;
  }

  return (
    <RehearsalCueLive
      player={playback.player}
      ownPath={ownPath}
      marks={playback.countMarks}
      loop={practice.loop}
    />
  );
};
