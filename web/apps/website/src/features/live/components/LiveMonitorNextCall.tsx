import { kkTokens } from '@furria/ui/tokens';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { FC } from 'react';
import {
  MONITOR_NEXT_CALL_EYEBROW,
  MONITOR_NO_NEXT_CALL,
  toNextCallText,
  toNextCallWhen,
} from '@/features/live/live-copy';
import type { MonitorCallView } from '@/features/live/live-view';
import { LiveMonitorEyebrow } from './LiveMonitorEyebrow';

interface LiveMonitorNextCallProps {
  nextCall: MonitorCallView['nextCall'];
}

const nextCallLinesOf = (nextCall: MonitorCallView['nextCall']): { what: string; when: string } =>
  nextCall === null
    ? { what: MONITOR_NO_NEXT_CALL, when: '' }
    : { what: toNextCallText(nextCall.name), when: toNextCallWhen(nextCall.when) };

const LINE_PAINT = {
  fontFamily: kkTokens.font.body,
  fontWeight: 700,
  color: 'text.secondary',
} as const;

export const LiveMonitorNextCall: FC<LiveMonitorNextCallProps> = ({ nextCall }) => {
  const shown = nextCallLinesOf(nextCall);

  return (
    <Stack sx={{ gap: 1.25, minWidth: 0 }}>
      <LiveMonitorEyebrow tone="muted" size="small">
        {MONITOR_NEXT_CALL_EYEBROW}
      </LiveMonitorEyebrow>
      <Typography variant="h2" component="p" sx={LINE_PAINT}>
        {shown.what}
      </Typography>
      <Typography variant="h2" component="p" sx={LINE_PAINT}>
        {shown.when}
      </Typography>
    </Stack>
  );
};
