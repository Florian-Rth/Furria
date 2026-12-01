import ButtonBase from '@mui/material/ButtonBase';
import type { FC } from 'react';
import { KkIcon } from '../../../KkIcon';
import { practiceChip } from '../practice-paint';

interface KkRehearsalPracticeRepeatProps {
  text: string;
  label: string;
  pressed: boolean;
  disabled: boolean;
  onToggle: () => void;
}

export const KkRehearsalPracticeRepeat: FC<KkRehearsalPracticeRepeatProps> = ({
  text,
  label,
  pressed,
  disabled,
  onToggle,
}) => (
  <ButtonBase
    aria-label={label}
    aria-pressed={pressed}
    disabled={disabled}
    onClick={onToggle}
    sx={[
      practiceChip,
      (theme) => ({
        '&[aria-pressed="true"]': {
          backgroundColor: (theme.vars ?? theme).palette.info.main,
          borderColor: (theme.vars ?? theme).palette.info.main,
          color: (theme.vars ?? theme).palette.info.contrastText,
        },
      }),
    ]}
  >
    <KkIcon name="repeat" size="small" />
    {text}
  </ButtonBase>
);
