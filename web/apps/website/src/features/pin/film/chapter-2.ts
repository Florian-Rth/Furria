import type { PinShot } from './film-types';

export const CHAPTER_2_SHOTS: readonly PinShot[] = [
  {
    id: 'bild.picture',
    section: 'picture',
    from: 0.12,
    to: 0.6,
    seconds: 10,
    kind: 'flow',
  },
  { id: 'bild.rebuild', section: 'picture', from: 0.6, to: 0.88, seconds: 7, kind: 'flow' },
  {
    id: 'bild.complete',
    section: 'picture',
    from: 0.88,
    to: 1,
    seconds: 4,
    kind: 'read',
    ease: 'outCubic',
    hold: true,
  },
];
