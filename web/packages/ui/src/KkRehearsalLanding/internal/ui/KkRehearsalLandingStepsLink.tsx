import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { FC } from 'react';
import type { RehearsalRouteLink } from '../../../internal/rehearsal-link';
import { rehearsalCard, rehearsalReach, rehearsalRise } from '../../../internal/rehearsal-paint';
import { WAVE_BARS } from '../../../internal/rehearsal-wave';
import { KkIcon } from '../../../KkIcon';

const MINI_BARS = WAVE_BARS.slice(0, 24);
const MINI_WIDTH = 9;
const MINI_HEIGHT = 2.5;
const ROW_HEIGHT = 6;
const STEPS_DELAY_MS = 240;

const bars = MINI_BARS.map((bar) => (
  <Box
    key={bar.key}
    component="span"
    sx={{ flex: 1, height: bar.height, borderRadius: '1px', backgroundColor: 'text.disabled' }}
  />
));

interface KkRehearsalLandingStepsLinkProps {
  title: string;
  fact: string;
  link: RehearsalRouteLink;
}

export const KkRehearsalLandingStepsLink: FC<KkRehearsalLandingStepsLinkProps> = ({
  title,
  fact,
  link,
}) => (
  <ButtonBase
    {...link}
    sx={[
      rehearsalReach,
      rehearsalCard,
      (theme) => ({
        flexShrink: 0,
        minHeight: theme.spacing(ROW_HEIGHT),
        px: 1.75,
        gap: 1.5,
        justifyContent: 'flex-start',
        ...rehearsalRise(STEPS_DELAY_MS),
      }),
    ]}
  >
    <Stack
      direction="row"
      component="span"
      aria-hidden
      sx={(theme) => ({
        alignItems: 'center',
        gap: '1.5px',
        flexShrink: 0,
        width: theme.spacing(MINI_WIDTH),
        height: theme.spacing(MINI_HEIGHT),
      })}
    >
      {bars}
    </Stack>
    <Typography variant="subtitle2" component="span">
      {title}
    </Typography>
    <Typography
      variant="body2"
      component="span"
      noWrap
      sx={{ flexGrow: 1, minWidth: 0, fontWeight: 600, color: 'text.secondary' }}
    >
      {fact}
    </Typography>
    <KkIcon name="chevron" size="small" sx={{ color: 'text.disabled' }} />
  </ButtonBase>
);
