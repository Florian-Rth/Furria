import Box from '@mui/material/Box';
import { motion } from 'motion/react';
import type { FC } from 'react';
import type { KkGroupTone } from '../../../internal/group-tone';
import { shadeFill, shadeWash } from '../../../internal/score-paint';
import { kkTokens } from '../../../tokens';
import { LANE_VARS, stepsBottom, waveTop } from '../timeline-paint';
import type { KkTimelinePan } from '../use-sticky-name';
import { useStickyName } from '../use-sticky-name';
import { CUT_LABEL, watchWholeLabel } from '../watch-whole-label';

export interface KkTimelinePart {
  key: number;
  label: string;
  from: number;
  to: number;
  shade: number;
  current: boolean;
}

interface KkTimelinePartBandProps {
  part: KkTimelinePart;
  tone: KkGroupTone | null;
  place: { left: string; width: string };
  pan: KkTimelinePan;
}

export const KkTimelinePartBand: FC<KkTimelinePartBandProps> = ({ part, tone, place, pan }) => {
  const sticky = useStickyName(pan, part.from);
  const nameRef = (node: HTMLElement | null): (() => void) | undefined => {
    sticky.nameRef(node);

    return watchWholeLabel(node);
  };
  const wash = (
    <Box
      component="span"
      data-kk-timeline-part-wash
      sx={(theme) => ({
        position: 'absolute',
        left: 0,
        right: 0,
        top: waveTop,
        bottom: stepsBottom,
        ...shadeWash(theme, tone, part.shade),
      })}
    />
  );
  const chip = (
    <Box
      component="span"
      data-kk-timeline-part
      ref={sticky.chipRef}
      data-current={part.current}
      sx={(theme) => ({
        position: 'absolute',
        left: kkTokens.line.hair,
        right: kkTokens.line.hair,
        top: `calc(var(${LANE_VARS.ruler}) + 2px)`,
        height: `calc(var(${LANE_VARS.parts}) - 4px)`,
        display: 'grid',
        alignItems: 'center',
        px: 0.75,
        borderRadius: `${kkTokens.radius.bar}px`,
        typography: 'caption',
        fontWeight: 800,
        letterSpacing: kkTokens.type.tracking.label,
        textTransform: 'uppercase',
        textAlign: 'left',
        lineHeight: 1,
        whiteSpace: 'nowrap',
        overflow: 'clip',
        textOverflow: 'ellipsis',
        ...shadeFill(theme, tone, part.shade),
        '&[data-current="true"]': {
          boxShadow: `0 ${kkTokens.line.section}px 0 ${(theme.vars ?? theme).palette.text.primary}`,
        },
      })}
    >
      <Box
        ref={nameRef}
        component={motion.span}
        style={{ x: sticky.x }}
        sx={{
          ...CUT_LABEL,
          justifySelf: 'start',
          minWidth: 0,
          maxWidth: '100%',
          overflow: 'clip',
          textOverflow: 'ellipsis',
          verticalAlign: 'middle',
          willChange: 'transform',
        }}
      >
        {part.label}
      </Box>
    </Box>
  );

  return (
    <Box component="span" style={place} sx={{ position: 'absolute', inset: 0 }}>
      {wash}
      {chip}
    </Box>
  );
};
