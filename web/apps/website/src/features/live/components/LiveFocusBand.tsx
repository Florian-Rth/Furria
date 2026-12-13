import { KkEyebrow } from '@furria/ui/KkEyebrow';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import type { CSSObject, Theme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import type { FC } from 'react';
import { inkTintOf } from '@/features/live/live-paint';
import type { LiveFocusView } from '@/features/live/live-view';
import { LiveActNumber } from './LiveActNumber';
import { LiveDot } from './LiveDot';

const NOW_LINE = (theme: Theme): CSSObject => {
  const ink = (theme.vars ?? theme).palette.text.primary;

  return {
    position: 'relative',
    backgroundColor: inkTintOf(theme),
    borderTop: `3px solid ${ink}`,
    '&::before': {
      content: '""',
      position: 'absolute',
      left: theme.spacing(2),
      top: theme.spacing(-0.75),
      width: theme.spacing(1.125),
      height: theme.spacing(1.125),
      borderRadius: '50%',
      backgroundColor: ink,
    },
  };
};

const LIVE_DOT = <LiveDot kind="live" />;
const NO_DOT = (
  <Box component="span" sx={{ width: (theme) => theme.spacing(1.25), flexShrink: 0 }} />
);

interface LiveFocusBandProps {
  focus: LiveFocusView;
}

export const LiveFocusBand: FC<LiveFocusBandProps> = ({ focus }) => {
  const number = focus.number === null ? '' : String(focus.number);
  const mark = focus.live ? LIVE_DOT : NO_DOT;

  return (
    <Stack
      component="li"
      aria-current="step"
      data-live-focus
      sx={[{ gap: 0.5, py: 2, pl: 2, pr: 1.5, minWidth: 0 }, NOW_LINE]}
    >
      <KkEyebrow tone="muted" sx={{ color: 'text.primary', pl: 6 }}>
        {focus.eyebrow}
      </KkEyebrow>
      <Stack direction="row" sx={{ alignItems: 'baseline', gap: 1.25, minWidth: 0 }}>
        <Stack sx={{ alignSelf: 'center' }}>{mark}</Stack>
        <LiveActNumber number={number} size="focus" />
        <Typography
          variant="h1"
          component="p"
          aria-live="polite"
          sx={{ flex: 1, minWidth: 0, overflowWrap: 'anywhere' }}
        >
          {focus.title}
        </Typography>
      </Stack>
      <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 600, pl: 6 }}>
        {focus.meta}
      </Typography>
    </Stack>
  );
};
