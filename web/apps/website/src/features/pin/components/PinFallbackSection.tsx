import { kkTokens } from '@furria/ui/tokens';
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import type { SxProps, Theme } from '@mui/material/styles';
import type { FC } from 'react';
import {
  FALLBACK_REVEAL_ATTRIBUTE,
  FALLBACK_SECTION_ATTRIBUTE,
} from '../hooks/use-fallback-reveal';
import type { PinCopyLine } from '../pin-content';
import type { PinFallbackStillImage } from '../pin-fallback-stills';
import type { PinSectionId } from '../pin-sections';
import { PinFallbackLine } from './PinFallbackLine';
import { PinFallbackStill } from './PinFallbackStill';

export interface PinFallbackBeat {
  key: string;
  lines: readonly { key: string; line: PinCopyLine }[];
}

export interface PinFallbackSectionModel {
  id: PinSectionId;
  still: PinFallbackStillImage | null;
  priority: boolean;
  beats: readonly PinFallbackBeat[];
}

const revealMark = { [FALLBACK_REVEAL_ATTRIBUTE]: '' };

const SECTION_SX = { minHeight: '100svh', justifyContent: 'center', gap: { xs: 6, md: 8 } };

const BEAT_SX = {
  gap: 1.5,
  alignItems: 'flex-start',
  justifyContent: 'center',
  minHeight: { xs: '42svh', md: '36svh' },
};

const TEXT_SX = { px: kkTokens.layout.gutterX };

interface PinFallbackSectionProps {
  section: PinFallbackSectionModel;
  revealSx: SxProps<Theme>;
}

export const PinFallbackSection: FC<PinFallbackSectionProps> = ({ section, revealSx }) => {
  const revealList = Array.isArray(revealSx) ? revealSx : [revealSx];
  const sectionMark = { [FALLBACK_SECTION_ATTRIBUTE]: section.id };
  const still =
    section.still === null ? null : (
      <Stack {...revealMark} sx={revealList}>
        <PinFallbackStill still={section.still} priority={section.priority} />
      </Stack>
    );

  return (
    <Stack component="section" {...sectionMark} sx={SECTION_SX}>
      {still}
      <Container maxWidth="sm" disableGutters sx={TEXT_SX}>
        {section.beats.map((beat) => (
          <Stack key={beat.key} {...revealMark} sx={[BEAT_SX, ...revealList]}>
            {beat.lines.map((entry) => (
              <PinFallbackLine key={entry.key} line={entry.line} />
            ))}
          </Stack>
        ))}
      </Container>
    </Stack>
  );
};
