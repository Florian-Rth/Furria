import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import type { CSSObject } from '@mui/material/styles';
import type { FC } from 'react';
import { WAVE_BARS } from '../../../internal/rehearsal-wave';
import { kkTokens } from '../../../tokens';

type SketchDotKind = 'plain' | 'own' | 'target';

interface SketchDot {
  key: string;
  left: string;
  top: string;
  kind: SketchDotKind;
}

interface StepMark {
  key: string;
  left: string;
  label: string;
}

const SKETCH_HEIGHT = 144;
const STAGE_HEIGHT = 68;
const WAVE_HEIGHT = 34;
const DOT_SIDE = 14;
const OWN_SIDE = 18;
const PLAYHEAD_LEFT = '38%';
const GRID_LINES =
  'linear-gradient(to right, var(--mui-palette-divider) 1px, transparent 1px), linear-gradient(to bottom, var(--mui-palette-divider) 1px, transparent 1px)';

const DOTS: readonly SketchDot[] = [
  { key: 'front-1', left: '22%', top: '32%', kind: 'plain' },
  { key: 'front-2', left: '38%', top: '32%', kind: 'plain' },
  { key: 'front-3', left: '54%', top: '32%', kind: 'plain' },
  { key: 'front-4', left: '70%', top: '32%', kind: 'plain' },
  { key: 'back-1', left: '30%', top: '72%', kind: 'plain' },
  { key: 'back-2', left: '46%', top: '72%', kind: 'own' },
  { key: 'back-3', left: '62%', top: '72%', kind: 'plain' },
  { key: 'back-4', left: '78%', top: '72%', kind: 'plain' },
  { key: 'next', left: '46%', top: '32%', kind: 'target' },
];

const STEP_MARKS: readonly StepMark[] = [
  { key: 'step-1', left: '0%', label: '1' },
  { key: 'step-2', left: '24%', label: '2' },
  { key: 'step-3', left: '47%', label: '3' },
  { key: 'step-4', left: '71%', label: '4' },
];

const DOT_PAINT: Record<SketchDotKind, CSSObject> = {
  plain: { width: DOT_SIDE, height: DOT_SIDE, backgroundColor: 'text.secondary' },
  own: {
    width: OWN_SIDE,
    height: OWN_SIDE,
    backgroundColor: 'warning.main',
    boxShadow: '0 0 0 2px var(--mui-palette-background-default)',
  },
  target: {
    width: OWN_SIDE,
    height: OWN_SIDE,
    boxSizing: 'border-box',
    borderWidth: kkTokens.line.hair,
    borderStyle: 'dashed',
    borderColor: 'warning.main',
  },
};

const dots = DOTS.map((dot) => (
  <Box
    key={dot.key}
    component="span"
    sx={{
      position: 'absolute',
      left: dot.left,
      top: dot.top,
      borderRadius: '50%',
      transform: 'translate(-50%, -50%)',
      ...DOT_PAINT[dot.kind],
    }}
  />
));

const bars = WAVE_BARS.map((bar) => (
  <Box
    key={bar.key}
    component="span"
    sx={{ flex: 1, height: bar.height, borderRadius: '1px', backgroundColor: 'text.disabled' }}
  />
));

const stepMarks = STEP_MARKS.map((mark) => (
  <Box
    key={mark.key}
    component="span"
    sx={{
      position: 'absolute',
      top: -14,
      left: mark.left,
      pl: 0.375,
      typography: 'caption',
      fontFamily: kkTokens.font.display,
      lineHeight: 1,
      color: 'text.secondary',
      borderLeftWidth: 1,
      borderLeftStyle: 'solid',
      borderLeftColor: 'text.disabled',
    }}
  >
    {mark.label}
  </Box>
));

export const KkRehearsalGuideSketch: FC = () => (
  <Box
    aria-hidden
    sx={{
      position: 'relative',
      height: SKETCH_HEIGHT,
      borderRadius: `${kkTokens.radius.base}px`,
      backgroundColor: 'background.default',
      borderWidth: kkTokens.line.hair,
      borderStyle: 'solid',
      borderColor: 'divider',
    }}
  >
    <Box
      sx={{
        position: 'absolute',
        left: 16,
        right: 16,
        top: 12,
        height: STAGE_HEIGHT,
        borderRadius: '10px',
        borderWidth: kkTokens.line.hair,
        borderStyle: 'solid',
        borderColor: 'divider',
        borderBottomWidth: kkTokens.line.section,
        borderBottomColor: 'text.disabled',
        backgroundImage: GRID_LINES,
        backgroundSize: '25% 100%, 100% 33.4%',
      }}
    >
      {dots}
    </Box>
    <Stack
      direction="row"
      sx={{
        position: 'absolute',
        left: 16,
        right: 16,
        bottom: 14,
        height: WAVE_HEIGHT,
        alignItems: 'center',
        gap: '2px',
      }}
    >
      {bars}
      {stepMarks}
      <Box
        component="span"
        sx={{
          position: 'absolute',
          top: -6,
          bottom: -2,
          left: PLAYHEAD_LEFT,
          width: 2,
          borderRadius: '1px',
          backgroundColor: 'text.primary',
        }}
      />
    </Stack>
  </Box>
);
