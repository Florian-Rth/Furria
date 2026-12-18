import Box from '@mui/material/Box';
import type { FC } from 'react';
import { PIN_LAYERS } from '../../../../pin-layers';
import { usePinStage } from '../logic/use-pin-stage';

export const PinStageLayer: FC = () => {
  const stageRef = usePinStage();

  return (
    <Box
      ref={stageRef}
      aria-hidden
      sx={{
        position: 'absolute',
        inset: 0,
        zIndex: PIN_LAYERS.stage,
        pointerEvents: 'none',
        bgcolor: 'common.black',
        transition: 'filter 0.4s ease',
        '[data-pin-film="paused"] > &': { filter: 'brightness(0.4)' },
      }}
    />
  );
};
