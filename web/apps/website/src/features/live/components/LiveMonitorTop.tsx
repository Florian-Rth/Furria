import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';
import type { FC, ReactNode } from 'react';
import { LiveMonitorEyebrow } from './LiveMonitorEyebrow';

interface LiveMonitorTopProps {
  title: string;
  detail: ReactNode;
  trailing: ReactNode;
}

const DIVIDER = <Divider orientation="vertical" flexItem />;

export const LiveMonitorTop: FC<LiveMonitorTopProps> = ({ title, detail, trailing }) => {
  const divider = detail === null ? null : DIVIDER;

  return (
    <Stack
      direction="row"
      component="header"
      sx={{
        flexShrink: 0,
        alignItems: 'center',
        gap: 3.5,
        px: 6,
        py: 3,
        borderBottom: 1,
        borderColor: 'divider',
        minWidth: 0,
      }}
    >
      <LiveMonitorEyebrow tone="muted">{title}</LiveMonitorEyebrow>
      {divider}
      <Stack sx={{ flex: 1, minWidth: 0 }}>{detail}</Stack>
      {trailing}
    </Stack>
  );
};
