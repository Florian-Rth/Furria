import Stack from '@mui/material/Stack';
import type { FC, PropsWithChildren } from 'react';
import { rehearsalList } from '../../../internal/rehearsal-paint';

interface KkRehearsalSettingsGroupProps extends PropsWithChildren {
  label?: string;
}

export const KkRehearsalSettingsGroup: FC<KkRehearsalSettingsGroupProps> = ({
  label,
  children,
}) => (
  <Stack component="ul" aria-label={label} sx={rehearsalList}>
    {children}
  </Stack>
);
