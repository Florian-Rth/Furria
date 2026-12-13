import { KkEyebrow } from '@furria/ui/KkEyebrow';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { FC } from 'react';
import { END_OF_EVENING } from '@/features/live/live-copy';
import type { LiveActView, LiveNextView } from '@/features/live/live-view';
import { LiveActMark } from './LiveActMark';
import { LiveActNumber } from './LiveActNumber';

interface LiveNextRowProps {
  next: LiveNextView;
}

const actLinesOf = (
  act: LiveActView | null,
): { name: string; meta: string | null; number: string } =>
  act === null
    ? { name: END_OF_EVENING, meta: null, number: '' }
    : { name: act.name, meta: act.meta, number: String(act.number) };

export const LiveNextRow: FC<LiveNextRowProps> = ({ next }) => {
  const shown = actLinesOf(next.act);

  return (
    <Stack
      component="li"
      data-live-next
      sx={{ gap: 0.25, pt: 1.25, pb: 1, pl: 2, pr: 1.5, minWidth: 0 }}
    >
      <KkEyebrow tone="muted" sx={{ pl: 6 }}>
        {next.eyebrow}
      </KkEyebrow>
      <Stack direction="row" sx={{ alignItems: 'center', gap: 1.25, minWidth: 0 }}>
        <LiveActMark done={false} />
        <LiveActNumber number={shown.number} />
        <Stack sx={{ flex: 1, minWidth: 0 }}>
          <Typography
            variant="subtitle1"
            component="p"
            sx={{ fontWeight: 800, lineHeight: 1.25, overflowWrap: 'anywhere' }}
          >
            {shown.name}
          </Typography>
          <Typography
            variant="body2"
            sx={{ color: 'text.secondary', fontWeight: 600, lineHeight: 1.3 }}
          >
            {shown.meta}
          </Typography>
        </Stack>
      </Stack>
    </Stack>
  );
};
