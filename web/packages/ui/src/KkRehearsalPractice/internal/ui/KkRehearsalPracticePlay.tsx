import ButtonBase from '@mui/material/ButtonBase';
import type { FC } from 'react';
import { KkIcon } from '../../../KkIcon';
import { kkTokens } from '../../../tokens';
import { practiceRound } from '../practice-paint';

const PLAY_SIDE = 8;

export type KkRehearsalPracticePlaySize = 'large' | 'small';

interface KkRehearsalPracticePlayProps {
  playing: boolean;
  label: string;
  disabled: boolean;
  size?: KkRehearsalPracticePlaySize;
  onToggle: () => void;
}

export const KkRehearsalPracticePlay: FC<KkRehearsalPracticePlayProps> = ({
  playing,
  label,
  disabled,
  size = 'large',
  onToggle,
}) => {
  const icon = playing ? 'pause' : 'play';
  const iconSize = size === 'large' ? 'large' : 'medium';

  return (
    <ButtonBase
      aria-label={label}
      disabled={disabled}
      onClick={onToggle}
      data-size={size}
      sx={[
        practiceRound,
        (theme) => ({
          width: theme.spacing(PLAY_SIDE),
          height: theme.spacing(PLAY_SIDE),
          backgroundColor: (theme.vars ?? theme).palette.primary.main,
          color: (theme.vars ?? theme).palette.primary.contrastText,
          '&[data-size="small"]': { width: kkTokens.tapTarget, height: kkTokens.tapTarget },
        }),
      ]}
    >
      <KkIcon name={icon} size={iconSize} />
    </ButtonBase>
  );
};
