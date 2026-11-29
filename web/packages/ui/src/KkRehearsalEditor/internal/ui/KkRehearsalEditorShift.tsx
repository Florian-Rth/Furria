import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { FC } from 'react';
import { editorTile } from '../editor-paint';
import type { KkRehearsalEditorMove } from './KkRehearsalEditorMoveKey';
import { KkRehearsalEditorShiftKey } from './KkRehearsalEditorShiftKey';

interface KkRehearsalEditorShiftProps {
  text: string;
  label: string;
  earlier: KkRehearsalEditorMove;
  later: KkRehearsalEditorMove;
}

export const KkRehearsalEditorShift: FC<KkRehearsalEditorShiftProps> = ({
  text,
  label,
  earlier,
  later,
}) => (
  <Stack
    direction="row"
    role="group"
    aria-label={label}
    sx={(theme) => ({
      ...editorTile(theme),
      flex: '0 0 auto',
      width: '7.5rem',
      alignItems: 'center',
    })}
  >
    <KkRehearsalEditorShiftKey move={earlier} icon="back" />
    <Typography
      component="span"
      variant="caption"
      aria-hidden
      sx={{ flexShrink: 0, fontWeight: 800, color: 'text.secondary' }}
    >
      {text}
    </Typography>
    <KkRehearsalEditorShiftKey move={later} icon="chevron" />
  </Stack>
);
