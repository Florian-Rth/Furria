import Typography from '@mui/material/Typography';
import type { FC } from 'react';
import type { KkRehearsalEditorTone } from '../editor-paint';
import { toneInkOf } from '../editor-paint';

interface KkRehearsalEditorFactProps {
  text: string;
  tone?: KkRehearsalEditorTone;
}

export const KkRehearsalEditorFact: FC<KkRehearsalEditorFactProps> = ({ text, tone = 'quiet' }) => (
  <Typography
    component="span"
    variant="caption"
    noWrap
    data-tone={tone}
    sx={(theme) => ({
      flexShrink: 3,
      minWidth: 0,
      maxWidth: '55%',
      fontWeight: 700,
      '&:not([data-tone="quiet"])': { fontWeight: 800 },
      fontVariantNumeric: 'tabular-nums',
      ...toneInkOf(theme, tone),
    })}
  >
    {text}
  </Typography>
);
