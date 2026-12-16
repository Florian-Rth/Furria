import { kkTokens } from '@furria/ui/tokens';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import type { FC, PropsWithChildren, ReactNode } from 'react';
import { PIN_LAYERS } from '../../../../pin-layers';
import type { PinCopyLayout } from '../../../../pin-sections';

interface PinCopySlotProps extends PropsWithChildren {
  layout: PinCopyLayout;
  footer?: ReactNode;
}

const SAFE_TOP = 'env(safe-area-inset-top)';
const SAFE_BOTTOM = 'env(safe-area-inset-bottom)';

const columnSx = {
  split: {
    justifyContent: { xs: 'flex-end', md: 'center' },
    textAlign: 'left',
    '--copy-items': 'flex-start',
  },
  'lower-third': { justifyContent: 'flex-end', textAlign: 'center', '--copy-items': 'center' },
  top: {
    justifyContent: { xs: 'flex-start', md: 'center' },
    textAlign: 'left',
    '--copy-items': 'flex-start',
  },
  under: { justifyContent: 'flex-end', textAlign: 'center', '--copy-items': 'center' },
  flow: { justifyContent: 'flex-end', textAlign: 'left', '--copy-items': 'flex-start' },
} as const;

const beatAlignment = {
  split: { xs: 'end', md: 'center' },
  'lower-third': 'end',
  top: { xs: 'start', md: 'center' },
  under: 'end',
  flow: 'end',
} as const;

const columnSize = {
  split: { xs: 12, md: 4 },
  'lower-third': 12,
  top: { xs: 12, md: 4 },
  under: 12,
  flow: 12,
} as const;

const columnOffset = {
  split: { xs: 0, md: 1 },
  'lower-third': 0,
  top: { xs: 0, md: 1 },
  under: 0,
  flow: 0,
} as const;

const gutterOf = {
  split: { xs: kkTokens.layout.gutterX.xs, md: 0 },
  'lower-third': kkTokens.layout.gutterX,
  top: { xs: kkTokens.layout.gutterX.xs, md: 0 },
  under: kkTokens.layout.gutterX,
  flow: kkTokens.layout.gutterX,
} as const;

export const PinCopySlot: FC<PinCopySlotProps> = ({ layout, footer, children }) => (
  <Box
    sx={{
      position: 'fixed',
      inset: 0,
      zIndex: PIN_LAYERS.copy,
      pointerEvents: 'none',
      '[data-present="false"] > &': { opacity: 0 },
    }}
  >
    <Grid
      container
      sx={(theme) => ({
        position: 'relative',
        height: '100%',
        px: gutterOf[layout],
        pt: `calc(${theme.spacing(7)} + ${SAFE_TOP})`,
        pb: `calc(${theme.spacing(5)} + ${SAFE_BOTTOM})`,
        [theme.breakpoints.up('md')]: {
          pt: `calc(${theme.spacing(10)} + ${SAFE_TOP})`,
          pb: `calc(${theme.spacing(10)} + ${SAFE_BOTTOM})`,
        },
      })}
    >
      <Grid size={columnSize[layout]} offset={columnOffset[layout]} sx={{ height: '100%' }}>
        <Stack sx={{ height: '100%', ...columnSx[layout] }}>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: 'minmax(0, 1fr)',
              width: '100%',
              alignItems: beatAlignment[layout],
              '& > *': { gridArea: '1 / 1' },
            }}
          >
            {children}
          </Box>
          {footer}
        </Stack>
      </Grid>
    </Grid>
  </Box>
);
