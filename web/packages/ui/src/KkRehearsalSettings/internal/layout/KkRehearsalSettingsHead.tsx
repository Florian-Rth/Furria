import Stack from '@mui/material/Stack';
import type { FC, PropsWithChildren } from 'react';
import type { KkSx } from '../../../kk-sx';
import { kkTokens } from '../../../tokens';

interface KkRehearsalSettingsHeadProps extends PropsWithChildren {
  sx?: KkSx;
}

export const KkRehearsalSettingsHead: FC<KkRehearsalSettingsHeadProps> = ({ sx, children }) => (
  <Stack
    direction="row"
    sx={[
      {
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 1,
        minHeight: kkTokens.tapTarget,
      },
      ...(Array.isArray(sx) ? sx : [sx]),
    ]}
  >
    {children}
  </Stack>
);
