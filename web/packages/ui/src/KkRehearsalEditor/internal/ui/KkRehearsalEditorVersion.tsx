import ButtonBase from '@mui/material/ButtonBase';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { FC } from 'react';
import { blueInkOf } from '../../../internal/blue-ink';
import { editorChip } from '../editor-paint';

export type KkRehearsalEditorVersionMark =
  | { kind: 'current'; text: string }
  | { kind: 'restore'; text: string; label: string; busy: boolean; onPress: () => void };

interface KkRehearsalEditorVersionProps {
  title: string;
  meta: string;
  mark: KkRehearsalEditorVersionMark;
}

export const KkRehearsalEditorVersion: FC<KkRehearsalEditorVersionProps> = ({
  title,
  meta,
  mark,
}) => {
  const end =
    mark.kind === 'current' ? (
      <Typography
        component="span"
        variant="caption"
        sx={(theme) => ({ flexShrink: 0, fontWeight: 800, ...blueInkOf(theme) })}
      >
        {mark.text}
      </Typography>
    ) : (
      <ButtonBase
        aria-label={mark.label}
        disabled={mark.busy}
        onClick={mark.onPress}
        sx={editorChip}
      >
        {mark.text}
      </ButtonBase>
    );

  return (
    <Stack
      component="li"
      direction="row"
      sx={{ alignItems: 'center', gap: 1.25, minHeight: '3.75rem', pl: 1.75, pr: 1 }}
    >
      <Stack sx={{ flex: 1, minWidth: 0 }}>
        <Typography component="span" variant="subtitle2" noWrap sx={{ fontWeight: 800 }}>
          {title}
        </Typography>
        <Typography component="span" variant="caption" noWrap sx={{ color: 'text.secondary' }}>
          {meta}
        </Typography>
      </Stack>
      {end}
    </Stack>
  );
};
