import Typography from '@mui/material/Typography';
import type { FC } from 'react';

type LiveActNumberSize = 'row' | 'focus';

const NUMBER_VARIANTS = { row: 'h4', focus: 'h1' } as const;

interface LiveActNumberProps {
  number: string;
  size?: LiveActNumberSize;
}

export const LiveActNumber: FC<LiveActNumberProps> = ({ number, size = 'row' }) => (
  <Typography
    variant={NUMBER_VARIANTS[size]}
    component="span"
    sx={{
      flexShrink: 0,
      minWidth: (theme) => theme.spacing(3.5),
      textAlign: 'right',
      whiteSpace: 'nowrap',
      color: 'text.disabled',
      fontVariantNumeric: 'tabular-nums',
    }}
  >
    {number}
  </Typography>
);
