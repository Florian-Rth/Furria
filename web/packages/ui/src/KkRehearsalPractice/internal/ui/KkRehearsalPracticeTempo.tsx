import ButtonBase from '@mui/material/ButtonBase';
import type { FC } from 'react';
import { blueInkOf } from '../../../internal/blue-ink';
import { practiceChip } from '../practice-paint';

interface KkRehearsalPracticeTempoProps {
  text: string;
  label: string;
  slowed: boolean;
  onPress: () => void;
}

export const KkRehearsalPracticeTempo: FC<KkRehearsalPracticeTempoProps> = ({
  text,
  label,
  slowed,
  onPress,
}) => (
  <ButtonBase
    aria-label={label}
    onClick={onPress}
    data-slowed={slowed}
    sx={[
      practiceChip,
      (theme) => ({
        '&[data-slowed="true"]': { ...blueInkOf(theme), borderColor: 'currentColor' },
      }),
    ]}
  >
    {text}
  </ButtonBase>
);
