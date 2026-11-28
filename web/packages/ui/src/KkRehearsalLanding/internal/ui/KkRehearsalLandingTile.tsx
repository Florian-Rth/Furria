import ButtonBase from '@mui/material/ButtonBase';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { FC, PropsWithChildren } from 'react';
import type { RehearsalRouteLink } from '../../../internal/rehearsal-link';
import { rehearsalCard, rehearsalReach } from '../../../internal/rehearsal-paint';
import { KkEyebrow } from '../../../KkEyebrow';

interface KkRehearsalLandingTileProps extends PropsWithChildren {
  eyebrow: string;
  value: string;
  foot: string | null;
  link: RehearsalRouteLink;
}

export const KkRehearsalLandingTile: FC<KkRehearsalLandingTileProps> = ({
  eyebrow,
  value,
  foot,
  link,
  children,
}) => {
  const footText =
    foot === null ? null : (
      <Typography variant="body2" noWrap sx={{ fontWeight: 600, color: 'text.secondary' }}>
        {foot}
      </Typography>
    );

  return (
    <ButtonBase
      {...link}
      sx={[
        rehearsalReach,
        rehearsalCard,
        {
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'stretch',
          px: 1.75,
          py: 1.5,
        },
      ]}
    >
      <KkEyebrow tone="muted">{eyebrow}</KkEyebrow>
      <Typography variant="h3" component="span" noWrap sx={{ mt: 0.5 }}>
        {value}
      </Typography>
      <Stack direction="row" sx={{ alignItems: 'center', gap: 1, mt: 0.5, minWidth: 0 }}>
        {footText}
        {children}
      </Stack>
    </ButtonBase>
  );
};
