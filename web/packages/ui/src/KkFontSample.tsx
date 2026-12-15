import Box from '@mui/material/Box';
import type { FC, PropsWithChildren } from 'react';
import type { KkSx } from './kk-sx';
import { kkTokens } from './tokens';

const FABRIC = 'grey.500';
const BLANK_INK = 'common.white';

interface KkFontSampleProps extends PropsWithChildren {
  family: string;
  weight: number;
  ink: string | null;
  sx?: KkSx;
}

export const KkFontSample: FC<KkFontSampleProps> = ({ family, weight, ink, sx, children }) => (
  <Box
    component="p"
    aria-hidden
    data-kk-font-sample
    sx={[
      {
        m: 0,
        typography: 'h3',
        letterSpacing: 'normal',
        fontFamily: family,
        fontWeight: weight,
        lineHeight: 1.3,
        color: ink ?? BLANK_INK,
        px: 1.5,
        py: 1,
        borderRadius: `${kkTokens.radius.base}px`,
        bgcolor: FABRIC,
        overflowWrap: 'anywhere',
      },
      ...(Array.isArray(sx) ? sx : [sx]),
    ]}
  >
    {children}
  </Box>
);
