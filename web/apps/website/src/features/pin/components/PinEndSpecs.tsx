import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import type { PinSpec } from '../pin-content';
import { PinExperience } from './PinExperience/PinExperience';

interface PinEndSpecsProps {
  eyebrow: string;
  specs: readonly PinSpec[];
}

export const PinEndSpecs: FC<PinEndSpecsProps> = ({ eyebrow, specs }) => (
  <Stack sx={{ gap: 1 }}>
    <PinExperience.Eyebrow>{eyebrow}</PinExperience.Eyebrow>
    <PinExperience.SpecGrid specs={specs} />
  </Stack>
);
