import type { PinSectionId } from './pin-sections';

export const FLARE_AT = 0.63;

export const SNAP_AT = 0.85;

export const CONFETTI_AT = 0.74;

export const PIN_PLAY_MARKS: Partial<Record<PinSectionId, readonly number[]>> = {
  metals: [FLARE_AT],
  explode: [SNAP_AT],
  universe: [CONFETTI_AT],
};
