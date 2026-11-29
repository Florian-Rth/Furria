import Typography from '@mui/material/Typography';
import type { FC } from 'react';

interface KkRehearsalPracticeGapProps {
  text: string;
}

export const KkRehearsalPracticeGap: FC<KkRehearsalPracticeGapProps> = ({ text }) => (
  <Typography component="span" variant="subtitle2" sx={{ color: 'text.secondary' }}>
    {text}
  </Typography>
);
