import type { TimelineRange } from '@furria/studio/music-timeline';

const SECONDS_PER_MINUTE = 60;
const PAD = 2;

export const clockOf = (seconds: number): string => {
  const whole = Math.max(0, Math.floor(seconds));
  const minutes = Math.floor(whole / SECONDS_PER_MINUTE);

  return `${minutes}:${String(whole % SECONDS_PER_MINUTE).padStart(PAD, '0')}`;
};

export const rangeTextOf = (range: TimelineRange | null): string =>
  range === null ? '' : `${clockOf(range.start)}–${clockOf(range.end)}`;

export const stepTitleOf = (number: number, name: string): string =>
  name.trim() === '' ? `Schritt ${number}` : name;
