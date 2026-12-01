import ButtonBase from '@mui/material/ButtonBase';
import type { FC } from 'react';
import { goldInkOf } from '../../../internal/gold-ink';
import { tapArea } from '../../../internal/tap-area';
import { editorChip } from '../editor-paint';

interface KkRehearsalEditorUploadProps {
  text: string;
  label: string;
  failed: boolean;
  onDismiss: () => void;
}

export const KkRehearsalEditorUpload: FC<KkRehearsalEditorUploadProps> = ({
  text,
  label,
  failed,
  onDismiss,
}) => (
  <ButtonBase
    aria-label={failed ? label : undefined}
    disabled={!failed}
    onClick={onDismiss}
    data-failed={failed}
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
        '&[data-failed="true"]': {
          ...goldInkOf(theme),
          borderColor: 'currentColor',
        },
      }),
    ]}
  >
    {text}
  </ButtonBase>
);
