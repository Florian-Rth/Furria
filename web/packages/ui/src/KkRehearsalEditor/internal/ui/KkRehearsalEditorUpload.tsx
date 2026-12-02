import ButtonBase from '@mui/material/ButtonBase';
import LinearProgress from '@mui/material/LinearProgress';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { goldInkOf } from '../../../internal/gold-ink';
import { tapArea } from '../../../internal/tap-area';
import { kkTokens } from '../../../tokens';
import { editorChip } from '../editor-paint';

const FULL_PERCENT = 100;

export type KkRehearsalEditorUploadProgress = number | 'unknown' | null;

interface KkRehearsalEditorUploadProps {
  text: string;
  label: string;
  progress: KkRehearsalEditorUploadProgress;
  failed: boolean;
  onDismiss: () => void;
}

export const KkRehearsalEditorUpload: FC<KkRehearsalEditorUploadProps> = ({
  text,
  label,
  progress,
  failed,
  onDismiss,
}) => {
  const share = typeof progress === 'number' ? progress : 0;
  const variant = progress === 'unknown' ? 'indeterminate' : 'determinate';
  const bar =
    failed || progress === null ? null : (
      <LinearProgress
        variant={variant}
        value={share * FULL_PERCENT}
        color="info"
        aria-hidden
        sx={{ height: kkTokens.line.section, borderRadius: `${kkTokens.radius.bar}px` }}
      />
    );

  return (
    <ButtonBase
      aria-label={failed ? label : undefined}
      disabled={!failed}
      onClick={onDismiss}
      data-failed={failed}
      sx={[
        editorChip,
        tapArea(),
        (theme) => ({
          height: 'auto',
          minHeight: '2rem',
          paddingBlock: theme.spacing(0.5),
          paddingInline: theme.spacing(1.25),
          borderColor: 'transparent',
          backgroundColor: `color-mix(in srgb, ${(theme.vars ?? theme).palette.background.paper} 90%, transparent)`,
          color: (theme.vars ?? theme).palette.text.primary,
          '&.Mui-disabled': { opacity: 1 },
          '&[data-failed="true"]': {
            ...goldInkOf(theme),
            borderColor: 'currentColor',
          },
        }),
      ]}
    >
      <Stack sx={{ minWidth: 0, gap: 0.5, alignItems: 'stretch' }}>
        {text}
        {bar}
      </Stack>
    </ButtonBase>
  );
};
