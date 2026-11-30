import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import type { FC } from 'react';
import { stepsRow } from '../steps-row';
import { KkRehearsalLandingWave } from './KkRehearsalLandingWave';

interface KkRehearsalLandingStepsBlankProps {
  title: string;
  fact: string;
}

export const KkRehearsalLandingStepsBlank: FC<KkRehearsalLandingStepsBlankProps> = ({
  title,
  fact,
}) => (
  <Box sx={stepsRow}>
    <KkRehearsalLandingWave ink="text.disabled" />
    <Typography variant="subtitle2" component="span">
      {title}
    </Typography>
    <Typography
      variant="body2"
      component="span"
      noWrap
      sx={{ minWidth: 0, fontWeight: 600, color: 'text.disabled' }}
    >
      {fact}
    </Typography>
  </Box>
);
