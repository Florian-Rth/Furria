import type { FC } from 'react';
import { PinAutoRing } from './PinAutoRing';
import { PinGateDemo } from './PinGateDemo';
import { PinGateRing } from './PinGateRing';
import { PinHoldAnchor } from './PinHoldAnchor';

export const PinPillGate: FC = () => (
  <>
    <PinGateRing />
    <PinAutoRing />
    <PinGateDemo />
    <PinHoldAnchor />
  </>
);
