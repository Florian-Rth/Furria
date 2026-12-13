import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { FC } from 'react';

interface LiveQuietRowProps {
  text: string;
}

export const LiveQuietRow: FC<LiveQuietRowProps> = ({ text }) => (
  <Stack component="li" sx={{ py: 1.5, px: 2 }}>
    <Typography variant="body2" sx={{ color: 'text.disabled', fontWeight: 600 }}>
      {text}
    </Typography>
  </Stack>
);
