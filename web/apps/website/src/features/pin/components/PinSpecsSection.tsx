import { kkTokens } from '@furria/ui/tokens';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import type { PinEngine } from '../engine/pin-engine';
import { useExploreMode } from '../hooks/use-explore-mode';
import { PIN_SPECS, PIN_SPECS_EYEBROW } from '../pin-content';
import { PIN_SPECS_STAGE_WINDOW } from '../pin-sections';
import { PinExperience } from './PinExperience/PinExperience';
import { PinTrueSizeBeat } from './PinTrueSizeBeat';

interface PinSpecsSectionProps {
  engine: PinEngine;
}

const STAGE_WINDOW = `${PIN_SPECS_STAGE_WINDOW * 100}lvh`;

export const PinSpecsSection: FC<PinSpecsSectionProps> = ({ engine }) => {
  const explore = useExploreMode(engine);

  return (
    <PinExperience.Section id="specs">
      <PinTrueSizeBeat />
      <Container
        maxWidth="lg"
        disableGutters
        sx={(theme) => ({
          px: kkTokens.layout.gutterX,
          pb: `calc(${theme.spacing(8)} + env(safe-area-inset-bottom))`,
        })}
      >
        <Grid container columnSpacing={8}>
          <Grid size={{ xs: 12, md: 6 }}>
            <Box aria-hidden sx={{ height: { xs: STAGE_WINDOW, md: 0 } }} />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <Stack
              sx={{
                gap: { xs: 4, md: 6 },
                minHeight: { md: '100lvh' },
                justifyContent: { md: 'center' },
                py: { md: 8 },
              }}
            >
              <PinExperience.Eyebrow>{PIN_SPECS_EYEBROW}</PinExperience.Eyebrow>
              <PinExperience.SpecGrid specs={PIN_SPECS} />
              <Stack sx={{ gap: 2, alignItems: 'center' }}>
                <PinExperience.ExploreButton onOpen={explore.open} />
                <PinExperience.HomeLink />
              </Stack>
            </Stack>
          </Grid>
        </Grid>
      </Container>
    </PinExperience.Section>
  );
};
