import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { FC } from 'react';
import type { KkLiveDeskMode } from '../../live-desk-types';
import { deskEyebrowPaint, liveDotPaintOf } from '../live-desk-paint';

interface KkLiveDeskCardHeadProps {
  eyebrow: string;
  mode?: KkLiveDeskMode;
}

export const KkLiveDeskCardHead: FC<KkLiveDeskCardHeadProps> = ({ eyebrow, mode }) => {
  const dot =
    mode === undefined ? null : <Box component="span" aria-hidden sx={liveDotPaintOf(mode)} />;

  return (
    <Stack direction="row" sx={{ alignItems: 'center', gap: 1, minWidth: 0 }}>
      {dot}
      <Typography
        component="h2"
        variant="overline"
        sx={[deskEyebrowPaint, { color: 'text.primary' }]}
      >
        {eyebrow}
      </Typography>
    </Stack>
  );
};
