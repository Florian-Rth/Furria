import type { SxProps, Theme } from '@mui/material/styles';
import type { FC } from 'react';
import { usePinCounter } from '../logic/use-pin-counter';
import { PinEyebrow } from './PinEyebrow';

interface PinCounterProps {
  counterKey: string;
  initial: string;
  sx?: SxProps<Theme>;
}

export const PinCounter: FC<PinCounterProps> = ({ counterKey, initial, sx }) => {
  const textRef = usePinCounter(counterKey);

  return (
    <PinEyebrow textRef={textRef} sx={sx}>
      {initial}
    </PinEyebrow>
  );
};
