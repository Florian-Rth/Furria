import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import type { CSSObject, Theme } from '@mui/material/styles';
import { motion } from 'motion/react';
import type { FC } from 'react';
import { inkWash } from '../../../internal/ink-wash';
import { percentOf, SCORE_FIGURES } from '../../../internal/score-paint';
import { kkTokens } from '../../../tokens';
import { stepBlockInset, stepsBottom, stepsTop } from '../timeline-paint';
import type { KkTimelinePan } from '../use-sticky-name';
import { useStickyName } from '../use-sticky-name';
import { CUT_LABEL, watchWholeLabel } from '../watch-whole-label';
import { KkTimelineGlyph } from './KkTimelineGlyph';

export interface KkTimelineStepBlock {
  key: number;
  number: number;
  name: string;
  from: number;
  to: number;
  movement: boolean;
  video: boolean;
  checkStart?: boolean;
  checkEnd?: boolean;
}

const BLOCK_CONTAINER = 'kk-timeline-step';
const blockPaint = (theme: Theme): CSSObject => ({
  position: 'absolute',
  inset: stepBlockInset,
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr)',
  alignContent: 'center',
  justifyContent: 'stretch',
  justifyItems: 'start',
  px: 0.625,
  minWidth: 0,
  borderRadius: `${kkTokens.radius.bar}px`,
  borderWidth: kkTokens.line.hair,
  borderStyle: 'solid',
  borderColor: 'divider',
  backgroundColor: inkWash(theme, '5%'),
  color: 'text.primary',
  textAlign: 'left',
  containerType: 'inline-size',
  containerName: BLOCK_CONTAINER,
  overflow: 'clip',
  '&[data-selected="true"]': {
    borderColor: 'text.primary',
    borderWidth: kkTokens.line.section,
    backgroundColor: inkWash(theme, '10%'),
  },
  '&[data-check-start="true"]': {
    borderLeftWidth: kkTokens.line.section,
    borderLeftStyle: 'dashed',
    borderLeftColor: (theme.vars ?? theme).palette.warning.main,
  },
  '&[data-check-end="true"]': {
    borderRightWidth: kkTokens.line.section,
    borderRightStyle: 'dashed',
    borderRightColor: (theme.vars ?? theme).palette.warning.main,
  },
  '&[data-active="true"]': {
    boxShadow: `inset 0 ${kkTokens.line.page}px 0 ${(theme.vars ?? theme).palette.text.primary}`,
  },
  '& [data-kk-score-glyph][data-present="false"]': { color: 'text.secondary' },
  [`@container ${BLOCK_CONTAINER} (max-width: 4.5rem)`]: {
    '& [data-kk-timeline-step-name]': { display: 'none' },
  },
  [`@container ${BLOCK_CONTAINER} (max-width: 1.75rem)`]: {
    '& [data-kk-timeline-step-number], & [data-kk-timeline-step-glyphs]': { display: 'none' },
  },
});

interface KkTimelineStepProps {
  block: KkTimelineStepBlock;
  active: boolean;
  selected: boolean;
  pan: KkTimelinePan;
}

export const KkTimelineStep: FC<KkTimelineStepProps> = ({ block, active, selected, pan }) => {
  const sticky = useStickyName(pan, block.from);
  const place = { left: percentOf(block.from), width: percentOf(block.to - block.from) };
  const glyphs = (
    <Stack
      direction="row"
      component="span"
      data-kk-timeline-step-glyphs
      sx={{ gap: 0.375, alignItems: 'center', flexShrink: 0 }}
    >
      <KkTimelineGlyph kind="movement" present={block.movement} size="tiny" />
      <KkTimelineGlyph kind="video" present={block.video} size="tiny" />
    </Stack>
  );
  const face = (
    <Box
      ref={sticky.nameRef}
      component={motion.span}
      data-kk-timeline-step-face
      style={{ x: sticky.x }}
      sx={{
        display: 'grid',
        justifyItems: 'start',
        gap: 0.25,
        minWidth: 0,
        maxWidth: '100%',
        willChange: 'transform',
      }}
    >
      <Stack
        direction="row"
        component="span"
        sx={{ alignItems: 'baseline', gap: 0.5, minWidth: 0, maxWidth: '100%' }}
      >
        <Box
          component="span"
          data-kk-timeline-step-number
          sx={{
            fontFamily: kkTokens.font.display,
            typography: 'caption',
            lineHeight: 1,
            ...SCORE_FIGURES,
          }}
        >
          {block.number}
        </Box>
        <Box
          component="span"
          data-kk-timeline-step-name
          ref={watchWholeLabel}
          sx={{
            ...CUT_LABEL,
            typography: 'caption',
            fontWeight: 700,
            lineHeight: 1.1,
            minWidth: 0,
            whiteSpace: 'nowrap',
            overflow: 'clip',
            textOverflow: 'ellipsis',
          }}
        >
          {block.name}
        </Box>
      </Stack>
      {glyphs}
    </Box>
  );

  return (
    <Box
      style={place}
      sx={{
        position: 'absolute',
        top: stepsTop,
        bottom: stepsBottom,
        pointerEvents: 'none',
      }}
    >
      <Box
        ref={sticky.chipRef}
        component="span"
        data-selected={selected}
        data-active={active}
        data-check-start={block.checkStart === true}
        data-check-end={block.checkEnd === true}
        sx={blockPaint}
      >
        {face}
      </Box>
    </Box>
  );
};
