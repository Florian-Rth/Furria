import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { FC, PropsWithChildren } from 'react';
import { rehearsalRise } from '../../../internal/rehearsal-paint';

interface KkRehearsalLandingMetaProps extends PropsWithChildren {
  text: string;
}

export const KkRehearsalLandingMeta: FC<KkRehearsalLandingMetaProps> = ({ text, children }) => (
  <Stack direction="row" sx={{ alignItems: 'center', gap: 1, minWidth: 0, ...rehearsalRise(0) }}>
    <Typography
      variant="body2"
      noWrap
      sx={{ fontWeight: 600, color: 'text.secondary', fontVariantNumeric: 'tabular-nums' }}
    >
      {text}
    </Typography>
    {children}
  </Stack>
);
