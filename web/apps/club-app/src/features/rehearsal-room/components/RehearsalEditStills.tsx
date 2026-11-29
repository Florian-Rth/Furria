import type { FC } from 'react';
import { useEditor } from '../edit-context';
import type { RailStill } from '../formation-view';
import { RehearsalEditStill } from './RehearsalEditStill';

interface RehearsalEditStillsProps {
  stills: readonly RailStill[];
}

export const RehearsalEditStills: FC<RehearsalEditStillsProps> = ({ stills }) => {
  const { playback } = useEditor();

  const shown = stills.map((still) => (
    <RehearsalEditStill
      key={still.key}
      stage={playback.stage}
      dots={still.dots}
      text={still.text}
      label={still.label}
      state={still.state}
      onPress={still.onPress}
    />
  ));

  return shown;
};
