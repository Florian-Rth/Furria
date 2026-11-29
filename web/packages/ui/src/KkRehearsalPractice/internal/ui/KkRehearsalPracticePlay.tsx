import ButtonBase from '@mui/material/ButtonBase';
import type { FC } from 'react';
import { KkIcon } from '../../../KkIcon';
import { practiceRound } from '../practice-paint';

const PLAY_SIDE = 8;

interface KkRehearsalPracticePlayProps {
  playing: boolean;
  label: string;
  disabled: boolean;
  onToggle: () => void;
}

export const KkRehearsalPracticePlay: FC<KkRehearsalPracticePlayProps> = ({
  playing,
  label,
  disabled,
  onToggle,
}) => {
  const icon = playing ? 'pause' : 'play';

  return (
    <ButtonBase
      aria-label={label}
      disabled={disabled}
      onClick={onToggle}
      sx={[
        practiceRound,
        (theme) => ({
          width: theme.spacing(PLAY_SIDE),
          height: theme.spacing(PLAY_SIDE),
          backgroundColor: (theme.vars ?? theme).palette.primary.main,
          color: (theme.vars ?? theme).palette.primary.contrastText,
        }),
      ]}
    >
      <KkIcon name={icon} size="large" />
    </ButtonBase>
  );
};
