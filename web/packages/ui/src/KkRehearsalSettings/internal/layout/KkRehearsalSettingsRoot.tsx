import Stack from '@mui/material/Stack';
import type { FC, PropsWithChildren } from 'react';
import type { KkSx } from '../../../kk-sx';

interface KkRehearsalSettingsRootProps extends PropsWithChildren {
  label: string;
  sx?: KkSx;
}

export const KkRehearsalSettingsRoot: FC<KkRehearsalSettingsRootProps> = ({
  label,
  sx,
  children,
}) => (
  <Stack
    component="section"
    aria-label={label}
    data-kk-rehearsal-settings
    sx={[{ minWidth: 0, gap: 1 }, ...(Array.isArray(sx) ? sx : [sx])]}
  >
    {children}
  </Stack>
);
