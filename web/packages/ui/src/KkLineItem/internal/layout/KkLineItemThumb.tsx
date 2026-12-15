import Box from '@mui/material/Box';
import type { FC, PropsWithChildren } from 'react';

export type KkLineItemThumbSize = 'regular' | 'compact';

const THUMB_WIDTHS = {
  regular: { xs: '4.5rem', sm: '5rem' },
  compact: { xs: '3rem', sm: '3.25rem' },
} as const;

interface KkLineItemThumbProps extends PropsWithChildren {
  size?: KkLineItemThumbSize;
}

export const KkLineItemThumb: FC<KkLineItemThumbProps> = ({ size = 'regular', children }) => (
  <Box data-kk-line-item-thumb sx={{ width: THUMB_WIDTHS[size], flexShrink: 0 }}>
    {children}
  </Box>
);
