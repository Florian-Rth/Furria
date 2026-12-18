import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { ClothingFoilsSection } from './ClothingFoilsSection';
import { ClothingLogoGroupsSection } from './ClothingLogoGroupsSection';
import { ClothingRateSection } from './ClothingRateSection';
import { ClothingTemplatesSection } from './ClothingTemplatesSection';

export const ClothingPrintTab: FC = () => (
  <Stack sx={{ gap: 3, minWidth: 0 }}>
    <ClothingRateSection />
    <ClothingTemplatesSection />
    <ClothingFoilsSection />
    <ClothingLogoGroupsSection />
  </Stack>
);
