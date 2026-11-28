import ButtonBase from '@mui/material/ButtonBase';
import type { FC } from 'react';
import type { RehearsalRouteLink } from '../../../internal/rehearsal-link';
import { rehearsalReach } from '../../../internal/rehearsal-paint';
import type { KkIconName } from '../../../KkIcon';
import { goPill } from '../go-paint';
import { KkRehearsalLandingGoText } from './KkRehearsalLandingGoText';

interface KkRehearsalLandingGoProps {
  icon: KkIconName;
  label: string;
  hint: string | null;
  link: RehearsalRouteLink;
}

export const KkRehearsalLandingGo: FC<KkRehearsalLandingGoProps> = ({
  icon,
  label,
  hint,
  link,
}) => (
  <ButtonBase
    {...link}
    sx={[
      rehearsalReach,
      goPill,
      { backgroundColor: 'primary.main', color: 'primary.contrastText' },
    ]}
  >
    <KkRehearsalLandingGoText icon={icon} label={label} hint={hint} />
  </ButtonBase>
);
