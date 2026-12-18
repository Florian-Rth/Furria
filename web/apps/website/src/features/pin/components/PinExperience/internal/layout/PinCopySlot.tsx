import { kkTokens } from '@furria/ui/tokens';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import type { FC, PropsWithChildren, ReactNode } from 'react';
import { PIN_LAYERS } from '../../../../pin-layers';
import type { PinCopyLayout } from '../../../../pin-sections';

interface PinCopySlotProps extends PropsWithChildren {
  layout: PinCopyLayout;
  overlay?: ReactNode;
}

const SAFE_TOP = 'env(safe-area-inset-top)';
const DOCK = 'calc(var(--pin-dock-h, 0) * 1px)';

const columnSx = {
  split: {
    justifyContent: { xs: 'flex-end', md: 'center' },
    textAlign: 'left',
    '--copy-items': 'flex-start',
  },
  'lower-third': { justifyContent: 'flex-end', textAlign: 'center', '--copy-items': 'center' },
  under: { justifyContent: 'flex-end', textAlign: 'center', '--copy-items': 'center' },
} as const;

const beatAlignment = {
  split: { xs: 'end', md: 'center' },
  'lower-third': 'end',
  under: 'end',
} as const;

const columnSize = {
  split: { xs: 12, md: 4 },
  'lower-third': 12,
  under: 12,
} as const;

const columnOffset = {
  split: { xs: 0, md: 1 },
  'lower-third': 0,
  under: 0,
} as const;

const gutterOf = {
  split: { xs: kkTokens.layout.gutterX.xs, md: 0 },
  'lower-third': kkTokens.layout.gutterX,
  under: kkTokens.layout.gutterX,
} as const;

export const PinCopySlot: FC<PinCopySlotProps> = ({ layout, overlay, children }) => {
  const filmCopy = overlay === undefined || overlay === null ? 'off' : 'on';

  return (
    <Box
      sx={{
        position: 'absolute',
        inset: 0,
        zIndex: PIN_LAYERS.copy,
        pointerEvents: 'none',
        transition: 'opacity 0.4s ease',
        '[data-present="false"] > &': { opacity: 0 },
        '[data-pin-film="ended"] &': { opacity: 0 },
        '[data-pin-film="seeking"] &': { opacity: 0, transition: 'none' },
      }}
    >
      <Grid
        container
        sx={(theme) => ({
          position: 'relative',
          height: '100%',
          px: gutterOf[layout],
          pt: `calc(${theme.spacing(9)} + ${SAFE_TOP})`,
          pb: `calc(${theme.spacing(1)} + ${DOCK})`,
          [theme.breakpoints.up('md')]: {
            pt: `calc(${theme.spacing(10)} + ${SAFE_TOP})`,
            pb: `max(${theme.spacing(10)}, calc(${theme.spacing(2)} + ${DOCK}))`,
          },
        })}
      >
        <Grid size={columnSize[layout]} offset={columnOffset[layout]} sx={{ height: '100%' }}>
          <Stack
            sx={(theme) => ({
              height: '100%',
              ...columnSx[layout],
              [theme.breakpoints.down('md')]: {
                '[data-pin-film="ready"] &, [data-pin-section="opening"] &': {
                  textAlign: 'center',
                  '--copy-items': 'center',
                },
              },
            })}
          >
            <Box
              data-film-copy={filmCopy}
              sx={{
                display: 'grid',
                gridTemplateColumns: 'minmax(0, 1fr)',
                width: '100%',
                alignItems: beatAlignment[layout],
                '& > *': { gridArea: '1 / 1' },
                '& > [data-pin-beat]': { transition: 'opacity 0.4s ease' },
                '&[data-film-copy="on"] > [data-pin-beat]': { opacity: 0 },
              }}
            >
              {children}
              {overlay}
            </Box>
          </Stack>
        </Grid>
      </Grid>
    </Box>
  );
};
