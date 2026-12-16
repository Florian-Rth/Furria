import { kkTokens } from '@furria/ui/tokens';
import type { PinWindow } from './pin-content';

export interface PinDialTick {
  key: number;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  strokeWidth: number;
  opacity: number;
}

const TICKS = 60;
const OUTER = 98;
const MINOR_LENGTH = 5;
const MAJOR_LENGTH = 11;
const HAND_LENGTH = 20;

export const PIN_DIAL_RADIUS = OUTER;

export const PIN_DIAL_HAND_TIP = -OUTER + 2;

export const PIN_DIAL_HAND_TAIL = -OUTER + HAND_LENGTH;

export const PIN_DIAL_TICKS: readonly PinDialTick[] = Array.from({ length: TICKS }, (_, index) => {
  const angle = (index / TICKS) * Math.PI * 2;
  const major = index % 5 === 0;
  const inner = OUTER - (major ? MAJOR_LENGTH : MINOR_LENGTH);
  return {
    key: index,
    x1: Math.sin(angle) * inner,
    y1: -Math.cos(angle) * inner,
    x2: Math.sin(angle) * OUTER,
    y2: -Math.cos(angle) * OUTER,
    strokeWidth: major ? kkTokens.line.section : kkTokens.line.hair,
    opacity: major ? 0.85 : 0.4,
  };
});

export const clockTurnsOf = (fromSeconds: number, toSeconds: number): number =>
  (toSeconds - fromSeconds) / 3600;

export const clockHandTransform = (scrub: PinWindow, turns: number): string =>
  `rotate(calc(clamp(0, (var(--beat-p, 0) - ${scrub[0]}) / ${scrub[1] - scrub[0]}, 1) * ${turns * 360}deg))`;
