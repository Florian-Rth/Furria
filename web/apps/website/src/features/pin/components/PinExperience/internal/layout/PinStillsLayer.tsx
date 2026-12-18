import { KkPhoto } from '@furria/ui/KkPhoto';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { PIN_LAYERS } from '../../../../pin-layers';
import { usePinStills } from '../logic/use-pin-stills';

const DOCK = 'calc(var(--pin-dock-h, 0) * 1px)';
const TOP = 'calc(var(--pin-top-h, 0) * 1px)';
const FEATHER = 'radial-gradient(closest-side, black 66%, transparent 100%)';

export const PinStillsLayer: FC = () => {
  const stills = usePinStills();

  return (
    <Box
      aria-hidden
      sx={(theme) => ({
        position: 'absolute',
        inset: 0,
        zIndex: PIN_LAYERS.stage,
        pointerEvents: 'none',
        bgcolor: 'common.black',
        transition: 'filter 0.4s ease',
        '[data-pin-film="paused"] > &': { filter: 'brightness(0.4)' },
        '[data-pin-film="ended"] > & > [data-still]': {
          height: `calc((100% - ${TOP} - ${DOCK}) * 0.38 - ${theme.spacing(3)})`,
        },
      })}
    >
      {stills.map((still) => (
        <Stack
          key={still.src}
          data-still={still.state}
          sx={(theme) => ({
            position: 'absolute',
            left: theme.spacing(2),
            right: theme.spacing(2),
            top: `calc(${TOP} + ${theme.spacing(3)})`,
            height: `calc((100% - ${TOP} - ${DOCK}) * 0.5)`,
            containerType: 'size',
            alignItems: 'center',
            justifyContent: 'center',
            opacity: 0,
            transition: 'opacity 0.9s ease',
            '@keyframes pin-still-in': { from: { opacity: 0 }, to: { opacity: 1 } },
            '&[data-still="current"]': { opacity: 1, animation: 'pin-still-in 0.9s ease both' },
            [theme.breakpoints.up('md')]: {
              left: '40%',
              right: '5%',
              top: `calc(${TOP} + ${theme.spacing(4)})`,
              height: `calc(100% - ${TOP} - ${DOCK} - ${theme.spacing(8)})`,
            },
          })}
        >
          <Box
            sx={{
              position: 'relative',
              width: `min(100cqw, 100cqh * ${still.aspectRatio})`,
              aspectRatio: still.aspectRatio,
              maskImage: FEATHER,
            }}
          >
            <KkPhoto alt="" image={still.image} fill fit="cover" />
          </Box>
        </Stack>
      ))}
    </Box>
  );
};
