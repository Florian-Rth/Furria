import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import type { FC } from 'react';
import { KkEyebrow } from '../../../KkEyebrow';
import { tileFrame } from '../tile-frame';

interface KkRehearsalLandingTileBlankProps {
  eyebrow: string;
  value: string;
  foot: string;
}

export const KkRehearsalLandingTileBlank: FC<KkRehearsalLandingTileBlankProps> = ({
  eyebrow,
  value,
  foot,
}) => (
  <Box sx={tileFrame}>
    <KkEyebrow tone="muted">{eyebrow}</KkEyebrow>
    <Typography variant="h3" component="span" noWrap sx={{ mt: 0.5, color: 'text.disabled' }}>
      {value}
    </Typography>
    <Typography variant="body2" noWrap sx={{ mt: 0.5, fontWeight: 600, color: 'text.secondary' }}>
      {foot}
    </Typography>
  </Box>
);
