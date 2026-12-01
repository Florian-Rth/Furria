import Typography from '@mui/material/Typography';
import type { FC } from 'react';
import type { KkRehearsalEditorTone } from '../editor-paint';
import { toneInkOf } from '../editor-paint';

interface KkRehearsalEditorNoteProps {
  text: string;
  tone: KkRehearsalEditorTone;
}

export const KkRehearsalEditorNote: FC<KkRehearsalEditorNoteProps> = ({ text, tone }) => (
  <Typography
    component="span"
    variant="caption"
    sx={(theme) => ({ textAlign: 'center', fontWeight: 800, ...toneInkOf(theme, tone) })}
  >
    {text}
  </Typography>
);
