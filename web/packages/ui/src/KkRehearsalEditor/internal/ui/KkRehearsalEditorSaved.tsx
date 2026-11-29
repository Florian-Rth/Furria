import ButtonBase from '@mui/material/ButtonBase';
import type { FC } from 'react';
import { goldInkOf } from '../../../internal/gold-ink';
import { tapArea } from '../../../internal/tap-area';
import { kkTokens } from '../../../tokens';
import { editorChip } from '../editor-paint';

export type KkRehearsalEditorSaveState = 'saved' | 'saving' | 'failed';

interface KkRehearsalEditorSavedProps {
  state: KkRehearsalEditorSaveState;
  text: string;
  label: string;
  onRetry: () => void;
}

export const KkRehearsalEditorSaved: FC<KkRehearsalEditorSavedProps> = ({
  state,
  text,
  label,
  onRetry,
}) => (
  <ButtonBase
    aria-label={label}
    disabled={state !== 'failed'}
    onClick={onRetry}
    data-state={state}
    sx={[
      editorChip,
      tapArea(),
      (theme) => ({
        height: '1.75rem',
        paddingInline: theme.spacing(1),
        borderColor: 'transparent',
        backgroundColor: `color-mix(in srgb, ${(theme.vars ?? theme).palette.background.paper} 86%, transparent)`,
        color: (theme.vars ?? theme).palette.text.secondary,
        '&.Mui-disabled': { opacity: 1 },
        '&[data-state="failed"]': {
          ...goldInkOf(theme),
          borderColor: 'currentColor',
        },
        '&[data-state="saving"]': { opacity: kkTokens.opacity.dimmed },
      }),
    ]}
  >
    {text}
  </ButtonBase>
);
