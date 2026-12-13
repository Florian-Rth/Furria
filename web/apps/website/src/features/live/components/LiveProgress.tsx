import { kkTokens } from '@furria/ui/tokens';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import type { CSSObject, Theme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import type { FC } from 'react';
import type { LiveProgressView } from '@/features/live/live-view';
import type { LiveLineState } from '@/features/live/schemas';

const SEGMENT_PAINTS: Record<LiveLineState, (theme: Theme) => CSSObject> = {
  done: (theme) => ({ backgroundColor: (theme.vars ?? theme).palette.text.primary }),
  onStage: (theme) => ({ backgroundColor: (theme.vars ?? theme).palette.primary.main }),
  next: (theme) => ({
    boxShadow: `inset 0 0 0 1.5px ${(theme.vars ?? theme).palette.text.primary}`,
  }),
  coming: (theme) => ({
    boxShadow: `inset 0 0 0 1.5px ${(theme.vars ?? theme).palette.text.disabled}`,
  }),
};

interface LiveProgressProps {
  progress: LiveProgressView;
}

export const LiveProgress: FC<LiveProgressProps> = ({ progress }) => {
  const segments = progress.segments.map((segment) => (
    <Box
      key={segment.key}
      sx={[
        {
          flex: 1,
          height: (theme) => theme.spacing(0.75),
          borderRadius: `${kkTokens.radius.bar}px`,
        },
        SEGMENT_PAINTS[segment.state],
      ]}
    />
  ));

  return (
    <Stack direction="row" sx={{ alignItems: 'center', gap: 1.5, minWidth: 0 }}>
      <Typography variant="subtitle2" component="p" sx={{ flexShrink: 0, whiteSpace: 'nowrap' }}>
        {progress.label}
      </Typography>
      <Stack direction="row" aria-hidden sx={{ flex: 1, gap: 0.375, minWidth: 0 }}>
        {segments}
      </Stack>
    </Stack>
  );
};
