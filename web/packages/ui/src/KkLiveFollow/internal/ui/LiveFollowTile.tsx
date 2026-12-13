import Box from '@mui/material/Box';
import type { CSSObject, Theme } from '@mui/material/styles';
import { AnimatePresence, motion } from 'motion/react';
import type { CSSProperties, FC } from 'react';
import { FlapTile } from '../../../internal/flap/FlapTile';
import { applyScheme, schemeInk } from '../../../internal/scheme-paint';
import { useReducedMotion } from '../../../internal/use-reduced-motion';
import { kkTokens } from '../../../tokens';

const { light, dark } = kkTokens.color;
const HIDDEN_ANGLE = -90;
const GONE_ANGLE = 90;
const TURN = { duration: 0.42, ease: [0.2, 0.9, 0.3, 1.1] } as const;
const FACE_STYLE: CSSProperties = {
  gridArea: '1 / 1',
  display: 'block',
  transformOrigin: '50% 50%',
};

const CELL: CSSObject = {
  position: 'relative',
  display: 'grid',
  placeItems: 'center',
  flexShrink: 0,
  minWidth: '3.75rem',
  height: '4.75rem',
  px: 0.75,
  perspective: '240px',
  '& > span:first-of-type': { top: 0, bottom: 0, borderRadius: `${kkTokens.radius.base * 0.7}px` },
};

const facePaint = (theme: Theme): CSSObject => ({
  ...theme.typography.poster,
  position: 'relative',
  lineHeight: 1,
  letterSpacing: 0,
  fontVariantNumeric: 'tabular-nums',
  ...applyScheme(theme, schemeInk(light.panel2, dark.ink)),
});

interface LiveFollowTileProps {
  value: string;
}

export const LiveFollowTile: FC<LiveFollowTileProps> = ({ value }) => {
  const reducedMotion = useReducedMotion();
  const enter = reducedMotion ? { opacity: 0 } : { rotateX: HIDDEN_ANGLE, opacity: 0 };
  const leave = reducedMotion ? { opacity: 0 } : { rotateX: GONE_ANGLE, opacity: 0 };
  const shown = { rotateX: 0, opacity: 1 };

  return (
    <Box component="span" aria-hidden data-kk-live-follow-tile sx={CELL}>
      <FlapTile tone="deep" />
      <Box component="span" sx={facePaint}>
        <AnimatePresence initial={false} mode="popLayout">
          <motion.span
            key={value}
            initial={enter}
            animate={shown}
            exit={leave}
            transition={TURN}
            style={FACE_STYLE}
          >
            {value}
          </motion.span>
        </AnimatePresence>
      </Box>
    </Box>
  );
};
