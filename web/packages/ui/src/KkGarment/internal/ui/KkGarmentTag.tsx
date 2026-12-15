import Box from '@mui/material/Box';
import type { FC, PropsWithChildren } from 'react';
import { kkTokens } from '../../../tokens';

export const KkGarmentTag: FC<PropsWithChildren> = ({ children }) => (
  <Box
    component="span"
    data-kk-garment-tag
    sx={{
      display: 'inline-flex',
      alignItems: 'center',
      px: 1,
      py: 0.25,
      borderRadius: `${kkTokens.radius.pill}px`,
      borderWidth: kkTokens.line.hair,
      borderStyle: 'solid',
      borderColor: 'text.primary',
      backgroundColor: 'background.paper',
      color: 'text.primary',
      typography: 'overline',
      fontWeight: 800,
      letterSpacing: kkTokens.type.tracking.label,
      textTransform: 'uppercase',
      lineHeight: 1.6,
    }}
  >
    {children}
  </Box>
);
