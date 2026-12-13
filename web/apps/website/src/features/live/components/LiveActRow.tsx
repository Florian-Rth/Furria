import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { FC } from 'react';
import type { LiveActView } from '@/features/live/live-view';
import { LiveActMark } from './LiveActMark';
import { LiveActNumber } from './LiveActNumber';

interface LiveActRowProps {
  act: LiveActView;
}

export const LiveActRow: FC<LiveActRowProps> = ({ act }) => {
  const number = String(act.number);
  const done = act.state === 'done';

  return (
    <Stack
      component="li"
      direction="row"
      data-live-act={act.state}
      sx={{
        alignItems: 'center',
        gap: 1.25,
        py: 1,
        pl: 2,
        pr: 1.5,
        borderTop: 1,
        borderColor: 'divider',
        minWidth: 0,
      }}
    >
      <LiveActMark done={done} />
      <LiveActNumber number={number} />
      <Stack sx={{ flex: 1, minWidth: 0 }}>
        <Typography
          variant="subtitle1"
          component="p"
          sx={{ fontWeight: 800, lineHeight: 1.25, overflowWrap: 'anywhere' }}
        >
          {act.name}
        </Typography>
        <Typography
          variant="body2"
          sx={{ color: 'text.secondary', fontWeight: 600, lineHeight: 1.3 }}
        >
          {act.meta}
        </Typography>
      </Stack>
    </Stack>
  );
};
