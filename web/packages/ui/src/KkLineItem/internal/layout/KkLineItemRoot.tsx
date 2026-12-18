import Stack from '@mui/material/Stack';
import type { FC, PropsWithChildren } from 'react';
import type { KkSx } from '../../../kk-sx';
import { kkTokens } from '../../../tokens';

interface KkLineItemRootProps extends PropsWithChildren {
  dimmed?: boolean;
  sx?: KkSx;
}

export const KkLineItemRoot: FC<KkLineItemRootProps> = ({ dimmed = false, sx, children }) => (
  <Stack
    direction="row"
    data-kk-line-item
    sx={[
      {
        minWidth: 0,
        gap: 1.5,
        alignItems: 'flex-start',
        py: 1.25,
        opacity: dimmed ? 0.55 : 1,
        '[data-kk-line-item] + &': {
          borderTopWidth: kkTokens.line.hair,
          borderTopStyle: 'solid',
          borderTopColor: 'divider',
        },
      },
      ...(Array.isArray(sx) ? sx : [sx]),
    ]}
  >
    {children}
  </Stack>
);
