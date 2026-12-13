import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import type { CSSObject, Theme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import type { FC } from 'react';
import { inkTintOf, MONITOR_TEXT_PAINT } from '@/features/live/live-paint';
import type { LiveFocusView } from '@/features/live/live-view';
import { LiveDot } from './LiveDot';
import { LiveMonitorEyebrow } from './LiveMonitorEyebrow';

const FOCUS_PAINT = (theme: Theme): CSSObject => {
  const ink = (theme.vars ?? theme).palette.text.primary;

  return {
    position: 'relative',
    backgroundColor: inkTintOf(theme, 8),
    borderTop: `6px solid ${ink}`,
    borderRadius: `0 0 ${theme.shape.borderRadius}px ${theme.shape.borderRadius}px`,
    '&::before': {
      content: '""',
      position: 'absolute',
      left: theme.spacing(4.25),
      top: theme.spacing(-1.25),
      width: theme.spacing(1.75),
      height: theme.spacing(1.75),
      borderRadius: '50%',
      backgroundColor: ink,
    },
  };
};

const LIVE_DOT = <LiveDot kind="live" size="large" />;
const NO_DOT = <Box component="span" sx={{ width: (theme) => theme.spacing(2.5) }} />;

interface LiveMonitorFocusProps {
  focus: LiveFocusView;
}

export const LiveMonitorFocus: FC<LiveMonitorFocusProps> = ({ focus }) => {
  const number = focus.number === null ? '' : String(focus.number);
  const mark = focus.live ? LIVE_DOT : NO_DOT;

  return (
    <Stack
      data-live-monitor-focus
      sx={[{ gap: 1.5, pt: 3.5, pb: 3.5, px: 4, minWidth: 0 }, FOCUS_PAINT]}
    >
      <LiveMonitorEyebrow tone="ink" sx={{ pl: 12, mb: 1.5 }}>
        {focus.eyebrow}
      </LiveMonitorEyebrow>
      <Stack direction="row" sx={{ alignItems: 'baseline', gap: 3, minWidth: 0 }}>
        <Stack sx={{ alignSelf: 'center', ml: -0.125 }}>{mark}</Stack>
        <Typography
          variant="display"
          component="span"
          sx={{ minWidth: (theme) => theme.spacing(6), textAlign: 'right', color: 'text.disabled' }}
        >
          {number}
        </Typography>
        <Typography
          variant="display"
          component="p"
          aria-live="polite"
          sx={{ flex: 1, minWidth: 0, textTransform: 'uppercase', overflowWrap: 'anywhere' }}
        >
          {focus.title}
        </Typography>
      </Stack>
      <Typography
        variant="h2"
        component="p"
        sx={{ ...MONITOR_TEXT_PAINT, fontWeight: 700, color: 'text.secondary', pl: 12 }}
      >
        {focus.meta}
      </Typography>
    </Stack>
  );
};
