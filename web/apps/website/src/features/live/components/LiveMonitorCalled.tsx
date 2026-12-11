import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { FC } from 'react';
import { MONITOR_CALL_EYEBROW, MONITOR_NO_CALL, toCallMeta } from '@/features/live/live-copy';
import { MONITOR_TEXT_PAINT } from '@/features/live/live-paint';
import type { LiveActView } from '@/features/live/live-view';
import { LiveMonitorEyebrow } from './LiveMonitorEyebrow';

interface LiveMonitorCalledProps {
  act: LiveActView | null;
}

const calledLinesOf = (act: LiveActView | null): { number: string; name: string; meta: string } =>
  act === null
    ? { number: '', name: MONITOR_NO_CALL, meta: '' }
    : { number: String(act.number), name: act.name, meta: toCallMeta(act.meta) };

export const LiveMonitorCalled: FC<LiveMonitorCalledProps> = ({ act }) => {
  const shown = calledLinesOf(act);
  const nameColor = act === null ? 'text.disabled' : 'text.primary';
  const number =
    act === null ? null : (
      <Typography variant="display" component="span" sx={{ color: 'text.disabled' }}>
        {shown.number}
      </Typography>
    );

  return (
    <Stack data-live-monitor-call sx={{ gap: 2, minWidth: 0 }}>
      <LiveMonitorEyebrow tone="call">{MONITOR_CALL_EYEBROW}</LiveMonitorEyebrow>
      <Stack direction="row" sx={{ alignItems: 'baseline', gap: 2.5, minWidth: 0 }}>
        {number}
        <Typography
          variant="display"
          component="p"
          aria-live="polite"
          sx={{
            flex: 1,
            minWidth: 0,
            color: nameColor,
            textTransform: 'uppercase',
            overflowWrap: 'anywhere',
          }}
        >
          {shown.name}
        </Typography>
      </Stack>
      <Typography
        variant="h1"
        component="p"
        sx={{ ...MONITOR_TEXT_PAINT, fontWeight: 700, color: 'text.secondary' }}
      >
        {shown.meta}
      </Typography>
    </Stack>
  );
};
