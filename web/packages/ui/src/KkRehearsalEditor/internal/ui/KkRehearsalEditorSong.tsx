import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { FC } from 'react';
import type { KkRehearsalEditorMove } from './KkRehearsalEditorMoveKey';
import { KkRehearsalEditorMoveKey } from './KkRehearsalEditorMoveKey';

interface KkRehearsalEditorSongProps {
  number: number;
  name: string;
  meta: string;
  up: KkRehearsalEditorMove;
  down: KkRehearsalEditorMove;
  remove: KkRehearsalEditorMove;
  busy: boolean;
}

export const KkRehearsalEditorSong: FC<KkRehearsalEditorSongProps> = ({
  number,
  name,
  meta,
  up,
  down,
  remove,
  busy,
}) => (
  <Stack
    component="li"
    direction="row"
    sx={{ alignItems: 'center', gap: 1.25, minHeight: '3.75rem', pl: 1.75, pr: 0.75 }}
  >
    <Typography
      component="span"
      variant="h4"
      sx={{ flexShrink: 0, minWidth: '1.25rem', fontVariantNumeric: 'tabular-nums' }}
    >
      {number}
    </Typography>
    <Stack sx={{ flex: 1, minWidth: 0 }}>
      <Typography component="span" variant="subtitle2" noWrap sx={{ fontWeight: 800 }}>
        {name}
      </Typography>
      <Typography
        component="span"
        variant="caption"
        noWrap
        sx={{ color: 'text.secondary', fontVariantNumeric: 'tabular-nums' }}
      >
        {meta}
      </Typography>
    </Stack>
    <KkRehearsalEditorMoveKey icon="moveUp" move={up} busy={busy} />
    <KkRehearsalEditorMoveKey icon="moveDown" move={down} busy={busy} />
    <KkRehearsalEditorMoveKey icon="delete" move={remove} busy={busy} />
  </Stack>
);
