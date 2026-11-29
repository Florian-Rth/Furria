import Typography from '@mui/material/Typography';
import type { FC } from 'react';
import { kkTokens } from '../../../tokens';

interface KkRehearsalEditorHeadingProps {
  text: string;
}

export const KkRehearsalEditorHeading: FC<KkRehearsalEditorHeadingProps> = ({ text }) => (
  <Typography
    component="h3"
    variant="caption"
    sx={{
      ...kkTokens.eyebrow,
      flex: 1,
      minWidth: 0,
      px: 0.5,
      pt: 0.5,
      color: 'text.secondary',
      textTransform: 'uppercase',
    }}
  >
    {text}
  </Typography>
);
