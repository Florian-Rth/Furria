import Box from '@mui/material/Box';
import type { FC } from 'react';
import { PIN_PART_LABEL_ORDER } from '../../../../pin-content';
import { PIN_LAYERS } from '../../../../pin-layers';
import { PinPartLabel } from './PinPartLabel';

export const PinPartLabels: FC = () => (
  <Box
    aria-hidden
    sx={{ position: 'fixed', inset: 0, zIndex: PIN_LAYERS.content, pointerEvents: 'none' }}
  >
    {PIN_PART_LABEL_ORDER.map((id) => (
      <PinPartLabel key={id} id={id} />
    ))}
  </Box>
);
