import Typography from '@mui/material/Typography';
import type { FC } from 'react';

interface KkRehearsalEditorFactProps {
  text: string;
}

export const KkRehearsalEditorFact: FC<KkRehearsalEditorFactProps> = ({ text }) => (
  <Typography
    component="span"
    variant="caption"
    noWrap
    sx={{
      flexShrink: 0,
      maxWidth: '55%',
      fontWeight: 700,
      fontVariantNumeric: 'tabular-nums',
      color: 'text.secondary',
    }}
  >
    {text}
  </Typography>
);
