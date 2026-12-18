import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { FC } from 'react';
import { kkTokens } from '../../../tokens';
import { deskEyebrowPaint } from '../live-desk-paint';

interface KkLiveDeskOrderEndProps {
  label: string;
}

export const KkLiveDeskOrderEnd: FC<KkLiveDeskOrderEndProps> = ({ label }) => (
  <Stack direction="row" sx={{ alignItems: 'center', gap: 2, minHeight: '2.5rem', px: 2.5 }}>
    <Box
      aria-hidden
      sx={{
        width: '0.625rem',
        height: kkTokens.line.hair,
        borderRadius: `${kkTokens.radius.bar}px`,
        bgcolor: 'text.disabled',
      }}
    />
    <Typography component="span" variant="overline" sx={deskEyebrowPaint}>
      {label}
    </Typography>
  </Stack>
);
