import { kkTokens } from '@furria/ui/tokens';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import ButtonBase from '@mui/material/ButtonBase';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { Link as RouterLink } from '@tanstack/react-router';
import type { FC } from 'react';
import type { ComingEventView } from '@/features/live/live-view';

interface LiveComingEventRowProps {
  event: ComingEventView;
}

export const LiveComingEventRow: FC<LiveComingEventRowProps> = ({ event }) => (
  <Stack component="li" sx={{ '& + &': { borderTop: 1, borderColor: 'divider' } }}>
    <ButtonBase
      component={RouterLink}
      to={event.href}
      sx={{ justifyContent: 'stretch', textAlign: 'left', py: 1, pl: 2, pr: 1.5 }}
    >
      <Stack direction="row" sx={{ flex: 1, alignItems: 'center', gap: 1.25, minWidth: 0 }}>
        <Stack sx={{ flexShrink: 0, minWidth: (theme) => theme.spacing(6) }}>
          <Typography
            variant="caption"
            component="span"
            sx={{
              ...kkTokens.eyebrow,
              textTransform: 'uppercase',
              color: 'text.disabled',
              lineHeight: 1.1,
            }}
          >
            {event.weekday}
          </Typography>
          <Typography variant="h4" component="span">
            {event.date}
          </Typography>
        </Stack>
        <Stack sx={{ flex: 1, minWidth: 0 }}>
          <Typography
            variant="subtitle1"
            component="span"
            sx={{ fontWeight: 800, lineHeight: 1.25, overflowWrap: 'anywhere' }}
          >
            {event.title}
          </Typography>
          <Typography
            variant="body2"
            component="span"
            sx={{ color: 'text.secondary', fontWeight: 600, lineHeight: 1.3 }}
          >
            {event.status}
          </Typography>
        </Stack>
        <ChevronRightIcon sx={{ color: 'text.secondary' }} />
      </Stack>
    </ButtonBase>
  </Stack>
);
