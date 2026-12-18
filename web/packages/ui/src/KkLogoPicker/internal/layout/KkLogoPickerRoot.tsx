import Stack from '@mui/material/Stack';
import type { FC, PropsWithChildren } from 'react';
import type { KkSx } from '../../../kk-sx';

interface KkLogoPickerRootProps extends PropsWithChildren {
  label: string;
  sx?: KkSx;
}

export const KkLogoPickerRoot: FC<KkLogoPickerRootProps> = ({ label, sx, children }) => (
  <Stack
    direction="row"
    role="group"
    aria-label={label}
    sx={[{ flexWrap: 'wrap', gap: 1.5, minWidth: 0 }, ...(Array.isArray(sx) ? sx : [sx])]}
  >
    {children}
  </Stack>
);
