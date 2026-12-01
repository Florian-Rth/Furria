import Box from '@mui/material/Box';
import type { FC } from 'react';
import { KkEyebrow } from '../../../KkEyebrow';

interface KkRehearsalSettingsTitleProps {
  title: string;
}

export const KkRehearsalSettingsTitle: FC<KkRehearsalSettingsTitleProps> = ({ title }) => (
  <Box component="h2" sx={{ m: 0, px: 0.5, minWidth: 0 }}>
    <KkEyebrow tone="muted">{title}</KkEyebrow>
  </Box>
);
