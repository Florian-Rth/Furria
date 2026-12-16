import { KK_DARK_SCHEME_ATTRIBUTE } from '@furria/ui/theme';
import { kkTokens } from '@furria/ui/tokens';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { FALLBACK_REVEAL_ATTRIBUTE, useFallbackReveal } from '../hooks/use-fallback-reveal';
import { PIN_COPY, PIN_FALLBACK_INTRO, PIN_SPECS, PIN_SPECS_EYEBROW } from '../pin-content';
import { PIN_FALLBACK_STILLS } from '../pin-fallback-stills';
import { PIN_GOLD_HAIRLINE, PIN_GOLD_VARIABLE } from '../pin-palette';
import type { PinSection, PinSectionId } from '../pin-sections';
import { PIN_SECTIONS } from '../pin-sections';
import { PinExperience } from './PinExperience/PinExperience';
import type { PinFallbackSectionModel } from './PinFallbackSection';
import { PinFallbackSection } from './PinFallbackSection';

const toFallbackSection = (section: PinSection, index: number): PinFallbackSectionModel => ({
  id: section.id,
  still: PIN_FALLBACK_STILLS[section.id] ?? null,
  priority: index === 0,
  beats: PIN_COPY[section.id].map((beat, beatIndex) => ({
    key: `${section.id}-${beatIndex}`,
    lines: beat.lines.map((line, lineIndex) => ({ key: `${line.kind}-${lineIndex}`, line })),
  })),
});

const sections = PIN_SECTIONS.filter((section) => section.copyLayout !== 'flow').map(
  toFallbackSection,
);

const darkScheme = { [KK_DARK_SCHEME_ATTRIBUTE]: '' };
const revealMark = { [FALLBACK_REVEAL_ATTRIBUTE]: '' };

const REVEAL_SX = {
  transition: 'opacity 0.9s ease, transform 0.9s cubic-bezier(0.2, 0.7, 0.2, 1)',
  [`&[${FALLBACK_REVEAL_ATTRIBUTE}=""]`]: { opacity: 0, transform: 'translateY(8px)' },
  '@media (prefers-reduced-motion: reduce)': { transition: 'opacity 0.4s ease', transform: 'none' },
};

interface PinFallbackStoryProps {
  resumeAt: PinSectionId | null;
}

const TEXT_SX = { px: kkTokens.layout.gutterX };

export const PinFallbackStory: FC<PinFallbackStoryProps> = ({ resumeAt }) => {
  const revealRef = useFallbackReveal(resumeAt);

  return (
    <Box
      ref={revealRef}
      component="main"
      {...darkScheme}
      sx={(theme) => ({
        minHeight: '100lvh',
        bgcolor: 'common.black',
        color: 'text.primary',
        [PIN_GOLD_VARIABLE]: PIN_GOLD_HAIRLINE,
        pt: `calc(${theme.spacing(8)} + env(safe-area-inset-top))`,
        pb: `calc(${theme.spacing(10)} + env(safe-area-inset-bottom))`,
      })}
    >
      <Container maxWidth="sm" disableGutters sx={TEXT_SX}>
        <PinExperience.Caption>{PIN_FALLBACK_INTRO}</PinExperience.Caption>
      </Container>
      <Container maxWidth="lg" disableGutters>
        {sections.map((section) => (
          <PinFallbackSection key={section.id} section={section} revealSx={REVEAL_SX} />
        ))}
      </Container>
      <Container maxWidth="sm" disableGutters sx={TEXT_SX}>
        <Stack {...revealMark} sx={[{ gap: 4, pt: { xs: 8, md: 12 } }, REVEAL_SX]}>
          <PinExperience.Eyebrow>{PIN_SPECS_EYEBROW}</PinExperience.Eyebrow>
          <PinExperience.SpecGrid specs={PIN_SPECS} />
          <PinExperience.HomeLink />
        </Stack>
      </Container>
    </Box>
  );
};
