import type { PinShot } from './film-types';

export const CHAPTER_1_SHOTS: readonly PinShot[] = [
  {
    id: 'besen.tease',
    section: 'opening',
    from: 0.35,
    to: 1,
    seconds: 1.8,
    kind: 'flow',
    ease: 'inOutSine',
  },
  {
    id: 'besen.flight',
    section: 'flight',
    from: 0,
    to: 1,
    seconds: 18,
    kind: 'read',
    ease: 'linear',
    hold: true,
  },
];
