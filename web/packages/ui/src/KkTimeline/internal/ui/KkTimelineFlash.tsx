import Box from '@mui/material/Box';
import { motion } from 'motion/react';
import type { FC } from 'react';
import { percentOf } from '../../../internal/score-paint';
import { useReducedMotion } from '../../../internal/use-reduced-motion';
import { kkTokens } from '../../../tokens';

interface KkTimelineFlashProps {
  share: number;
}

const SHOWN = { opacity: 1 } as const;
const FADED = { opacity: 0 } as const;
const FADE = { duration: 0.9, ease: 'easeOut' } as const;

export const KkTimelineFlash: FC<KkTimelineFlashProps> = ({ share }) => {
  const reduced = useReducedMotion();

  return (
    <Box
      component={motion.div}
      aria-hidden
      data-kk-timeline-flash
      initial={SHOWN}
      animate={reduced ? SHOWN : FADED}
      transition={FADE}
      style={{ left: percentOf(share) }}
      sx={{
        position: 'absolute',
        top: 0,
        bottom: 0,
        width: 0,
        pointerEvents: 'none',
        borderLeftWidth: kkTokens.line.page,
        borderLeftStyle: 'solid',
        borderLeftColor: 'info.main',
        boxShadow: (theme) =>
          `0 0 0 ${kkTokens.line.hair}px ${(theme.vars ?? theme).palette.info.main}`,
      }}
    />
  );
};
