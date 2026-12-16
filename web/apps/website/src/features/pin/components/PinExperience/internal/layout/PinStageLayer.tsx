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
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100lvh',
        zIndex: PIN_LAYERS.stage,
        pointerEvents: 'none',
        bgcolor: 'common.black',
      }}
    />
  );
};
