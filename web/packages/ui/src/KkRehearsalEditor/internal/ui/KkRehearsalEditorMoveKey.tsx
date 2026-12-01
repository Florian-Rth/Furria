import ButtonBase from '@mui/material/ButtonBase';
import type { FC } from 'react';
import { focusRing } from '../../../internal/focus-ring';
import { KkIcon } from '../../../KkIcon';
import { kkTokens } from '../../../tokens';

export interface KkRehearsalEditorMove {
  label: string;
  onPress: (() => void) | null;
}

interface KkRehearsalEditorMoveKeyProps {
  icon: 'moveUp' | 'moveDown' | 'delete';
  move: KkRehearsalEditorMove;
  busy: boolean;
}

export const KkRehearsalEditorMoveKey: FC<KkRehearsalEditorMoveKeyProps> = ({
  icon,
  move,
  busy,
}) => (
  <ButtonBase
    aria-label={move.label}
    title={move.label}
    disabled={busy || move.onPress === null}
    onClick={move.onPress ?? undefined}
    sx={(theme) => ({
      flexShrink: 0,
      width: kkTokens.tapTarget,
      height: kkTokens.tapTarget,
      borderRadius: `${kkTokens.radius.pill}px`,
      color: 'text.primary',
      '&.Mui-disabled': { color: 'text.disabled' },
      ...focusRing(theme),
    })}
  >
    <KkIcon name={icon} size="small" />
  </ButtonBase>
);
