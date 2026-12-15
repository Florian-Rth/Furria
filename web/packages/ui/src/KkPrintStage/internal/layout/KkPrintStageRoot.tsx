import Box from '@mui/material/Box';
import type { FC, PropsWithChildren, ReactNode } from 'react';
import { KkGarment } from '../../../KkGarment/KkGarment';
import type { KkSx } from '../../../kk-sx';

const STAGE_SPAN = { maxWidth: '28rem', marginInline: 'auto' } as const;

interface KkPrintStageRootProps extends PropsWithChildren {
  corner?: ReactNode;
  sx?: KkSx;
}

export const KkPrintStageRoot: FC<KkPrintStageRootProps> = ({ corner = null, sx, children }) => (
  <KkGarment sx={[STAGE_SPAN, ...(Array.isArray(sx) ? sx : [sx])]}>
    <KkGarment.View>
      <Box data-kk-print-stage sx={{ position: 'relative', width: '100%', height: '100%' }}>
        {children}
      </Box>
    </KkGarment.View>
    {corner}
  </KkGarment>
);
