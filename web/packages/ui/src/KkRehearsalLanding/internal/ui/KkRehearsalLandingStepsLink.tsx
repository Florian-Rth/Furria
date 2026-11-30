import ButtonBase from '@mui/material/ButtonBase';
import Typography from '@mui/material/Typography';
import type { FC } from 'react';
import type { RehearsalRouteLink } from '../../../internal/rehearsal-link';
import { rehearsalReach } from '../../../internal/rehearsal-paint';
import { KkIcon } from '../../../KkIcon';
import { stepsRow } from '../steps-row';
import { KkRehearsalLandingWave } from './KkRehearsalLandingWave';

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
  <ButtonBase {...link} sx={[rehearsalReach, stepsRow]}>
    <KkRehearsalLandingWave ink="text.secondary" />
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
