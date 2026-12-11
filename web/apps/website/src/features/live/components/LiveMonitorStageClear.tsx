import { kkTokens } from '@furria/ui/tokens';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import { keyframes } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import type { FC, ReactNode } from 'react';
import { STAGE_CLEAR_MS } from '@/features/live/hooks/use-live-monitor';
import {
  MONITOR_AFTER_LEAD,
  MONITOR_NEXT_LEAD,
  MONITOR_STAGE_CLEAR,
} from '@/features/live/live-copy';
import { MONITOR_TEXT_PAINT } from '@/features/live/live-paint';
import { liveRunOf, monitorFollowingOf } from '@/features/live/live-view';
import type { PublicLiveEvening } from '@/features/live/schemas';
import { LiveDot } from './LiveDot';
import { LiveMonitorEyebrow } from './LiveMonitorEyebrow';
import { LiveMonitorStageLine } from './LiveMonitorStageLine';

const drain = keyframes({ from: { transform: 'scaleX(1)' }, to: { transform: 'scaleX(0)' } });
const DRAIN_ANIMATION = `${drain} ${STAGE_CLEAR_MS}ms linear forwards`;
const FOLLOWING_PAINT = { fontFamily: kkTokens.font.body, fontWeight: 800 } as const;

interface LiveMonitorStageClearProps {
  evening: PublicLiveEvening;
  connection: ReactNode;
}

export const LiveMonitorStageClear: FC<LiveMonitorStageClearProps> = ({ evening, connection }) => {
  const { focus } = liveRunOf(evening);
  const following = monitorFollowingOf(evening);
  const number = focus.number === null ? '' : String(focus.number);
  const afterLead = following.after === null ? null : ` · ${MONITOR_AFTER_LEAD} `;

  return (
    <Stack role="status" data-live-monitor-stage-clear sx={{ flex: 1, minHeight: 0 }}>
      <Stack sx={{ flex: 1, justifyContent: 'center', gap: 3, minWidth: 0 }}>
        <LiveMonitorEyebrow tone="call" sx={{ pl: 20.5, mb: 2 }}>
          {MONITOR_STAGE_CLEAR}
        </LiveMonitorEyebrow>
        <Stack direction="row" sx={{ alignItems: 'baseline', gap: 3, pl: 6, pr: 6, minWidth: 0 }}>
          <Stack sx={{ alignSelf: 'center' }}>
            <LiveDot kind="live" size="large" />
          </Stack>
          <Typography
            variant="display"
            component="span"
            sx={{
              minWidth: (theme) => theme.spacing(6),
              textAlign: 'right',
              color: 'text.disabled',
            }}
          >
            {number}
          </Typography>
          <Typography
            variant="poster"
            component="p"
            sx={{ flex: 1, minWidth: 0, textTransform: 'uppercase', overflowWrap: 'anywhere' }}
          >
            {focus.title}
          </Typography>
        </Stack>
        <LiveMonitorStageLine />
        <Typography
          variant="display"
          component="p"
          sx={{ ...MONITOR_TEXT_PAINT, fontWeight: 700, color: 'text.secondary', pl: 20.5, pr: 6 }}
        >
          {focus.meta}
        </Typography>
      </Stack>
      <Stack sx={{ position: 'relative', bgcolor: 'background.paper' }}>
        <Box sx={{ height: (theme) => theme.spacing(0.5), bgcolor: 'divider' }}>
          <Box
            sx={{
              height: '100%',
              bgcolor: 'text.secondary',
              transformOrigin: 'left center',
              animation: DRAIN_ANIMATION,
            }}
          />
        </Box>
        <Stack direction="row" sx={{ alignItems: 'center', gap: 4, px: 6, py: 4 }}>
          <Typography
            variant="h1"
            component="p"
            noWrap
            sx={{ ...FOLLOWING_PAINT, flex: 1, minWidth: 0 }}
          >
            <Box component="span" sx={{ color: 'text.secondary' }}>
              {MONITOR_NEXT_LEAD}{' '}
            </Box>
            {following.next}
            <Box component="span" sx={{ color: 'text.secondary' }}>
              {afterLead}
            </Box>
            {following.after}
          </Typography>
          {connection}
        </Stack>
      </Stack>
    </Stack>
  );
};
