import CampaignOutlinedIcon from '@mui/icons-material/CampaignOutlined';
import Divider from '@mui/material/Divider';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { MONITOR_CALLS_HEAD } from '@/features/live/live-copy';
import type { MonitorCallView } from '@/features/live/live-view';
import { LiveMonitorCalled } from './LiveMonitorCalled';
import { LiveMonitorEyebrow } from './LiveMonitorEyebrow';
import { LiveMonitorNextCall } from './LiveMonitorNextCall';

interface LiveMonitorCallsProps {
  call: MonitorCallView;
}

export const LiveMonitorCalls: FC<LiveMonitorCallsProps> = ({ call }) => (
  <Paper
    component="aside"
    variant="outlined"
    sx={{ height: '100%', display: 'flex', flexDirection: 'column', gap: 3.5, p: 4, minWidth: 0 }}
  >
    <Stack direction="row" sx={{ alignItems: 'center', gap: 2 }}>
      <CampaignOutlinedIcon fontSize="large" sx={{ color: 'text.secondary' }} />
      <LiveMonitorEyebrow tone="ink">{MONITOR_CALLS_HEAD}</LiveMonitorEyebrow>
    </Stack>
    <Divider />
    <LiveMonitorCalled act={call.act} />
    <Stack sx={{ flex: 1 }} />
    <Divider />
    <LiveMonitorNextCall nextCall={call.nextCall} />
  </Paper>
);
