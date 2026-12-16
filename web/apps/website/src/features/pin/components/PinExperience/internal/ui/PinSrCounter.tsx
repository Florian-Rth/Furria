import type { FC } from 'react';
import { usePinCounter } from '../logic/use-pin-counter';
import { PinSrFigure } from './PinSrFigure';

interface PinSrCounterProps {
  counterKey: string;
  initial: string;
}

export const PinSrCounter: FC<PinSrCounterProps> = ({ counterKey, initial }) => {
  const textRef = usePinCounter(counterKey);

  return <PinSrFigure textRef={textRef}>{initial}</PinSrFigure>;
};
