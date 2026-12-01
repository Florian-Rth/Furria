import Typography from '@mui/material/Typography';
import type { FC } from 'react';
import { kkTokens } from '../../../tokens';

interface KkRehearsalPracticeCueProps {
  text: string;
}

export const KkRehearsalPracticeCue: FC<KkRehearsalPracticeCueProps> = ({ text }) => (
  <Typography
    component="span"
    variant="caption"
    sx={{
      px: 1,
      py: 0.375,
      fontWeight: 900,
      lineHeight: 1.2,
      whiteSpace: 'nowrap',
      fontVariantNumeric: 'tabular-nums',
      borderRadius: `${kkTokens.radius.pill}px`,
      color: 'warning.contrastText',
      bgcolor: 'warning.main',
      boxShadow: kkTokens.shadow.floating,
    }}
  >
    {text}
  </Typography>
);
