import ButtonBase from '@mui/material/ButtonBase';
import type { FC } from 'react';
import { focusRing } from '../../../internal/focus-ring';
import { KkIcon } from '../../../KkIcon';
import { kkTokens } from '../../../tokens';
import type { KkRehearsalEditorMove } from './KkRehearsalEditorMoveKey';

interface KkRehearsalEditorShiftKeyProps {
  move: KkRehearsalEditorMove;
  icon: 'back' | 'chevron';
}

const IGNORE = (): void => undefined;

export const KkRehearsalEditorShiftKey: FC<KkRehearsalEditorShiftKeyProps> = ({ move, icon }) => (
  <ButtonBase
    aria-label={move.label}
    disabled={move.onPress === null}
    onClick={move.onPress ?? IGNORE}
    sx={(theme) => ({
      flex: 1,
      height: '100%',
      color: (theme.vars ?? theme).palette.text.primary,
      transition: kkTokens.motion.press,
      '&:active': { transform: 'scale(0.94)' },
      '&.Mui-disabled': { opacity: kkTokens.opacity.dimmed },
      ...focusRing(theme),
    })}
  >
    <KkIcon name={icon} size="small" />
  </ButtonBase>
);
