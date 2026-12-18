import Typography from '@mui/material/Typography';
import type { FC } from 'react';
import { deskEyebrowPaint } from '../live-desk-paint';

interface KkLiveDeskNowTagProps {
  label: string;
}

export const KkLiveDeskNowTag: FC<KkLiveDeskNowTagProps> = ({ label }) => (
  <Typography
    component="span"
    variant="overline"
    sx={[deskEyebrowPaint, { color: 'text.primary', px: 1 }]}
  >
    {label}
  </Typography>
);
