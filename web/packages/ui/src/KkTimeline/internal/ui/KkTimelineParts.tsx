import Box from '@mui/material/Box';
import type { FC } from 'react';
import type { KkGroupTone } from '../../../internal/group-tone';
import { percentOf } from '../../../internal/score-paint';
import type { KkTimelinePan } from '../use-sticky-name';
import type { KkTimelinePart } from './KkTimelinePartBand';
import { KkTimelinePartBand } from './KkTimelinePartBand';

interface KkTimelinePartsProps {
  tone: KkGroupTone | null;
  parts: readonly KkTimelinePart[];
  pan: KkTimelinePan;
}

export const KkTimelineParts: FC<KkTimelinePartsProps> = ({ tone, parts, pan }) => {
  const bands = parts.map((part) => (
    <KkTimelinePartBand
      key={part.key}
      part={part}
      tone={tone}
      place={{ left: percentOf(part.from), width: percentOf(part.to - part.from) }}
      pan={pan}
    />
  ));

  return (
    <Box
      aria-hidden
      data-kk-timeline-parts
      sx={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
    >
      {bands}
    </Box>
  );
};
