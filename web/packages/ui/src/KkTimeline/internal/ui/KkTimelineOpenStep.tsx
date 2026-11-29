import Box from '@mui/material/Box';
import type { FC } from 'react';
import { percentOf } from '../../../internal/score-paint';
import { kkTokens } from '../../../tokens';
import { stepBlockInset } from '../timeline-paint';

interface KkTimelineOpenStepProps {
  share: number;
}

export const KkTimelineOpenStep: FC<KkTimelineOpenStepProps> = ({ share }) => (
  <Box
    aria-hidden
    data-kk-timeline-open-step
    style={{ left: percentOf(share), width: percentOf(1 - share) }}
    sx={{ position: 'absolute', top: 0, bottom: 0, pointerEvents: 'none' }}
  >
    <Box
      sx={{
        position: 'absolute',
        inset: stepBlockInset,
        borderRadius: `${kkTokens.radius.bar}px`,
        borderWidth: kkTokens.line.section,
        borderStyle: 'dashed',
        borderColor: 'text.primary',
      }}
    />
  </Box>
);
