import type { FC } from 'react';
import { KkIconButton } from '../../../KkIconButton';

interface KkRehearsalLandingLoopProps {
  label: string;
  playing: boolean;
  onToggle: () => void;
}

export const KkRehearsalLandingLoop: FC<KkRehearsalLandingLoopProps> = ({
  label,
  playing,
  onToggle,
}) => {
  const icon = playing ? 'pause' : 'play';

  return (
    <KkIconButton
      label={label}
      icon={icon}
      size="small"
      pressed={playing}
      onClick={onToggle}
      sx={{ color: 'text.secondary' }}
    />
  );
};
