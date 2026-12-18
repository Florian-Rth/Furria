import { COLOUR_NEEDLE_READY, COLOUR_POCKET_P } from '../scenes/act45/colour-scene';
import type { PinShot } from './film-types';

const FIRST_DROPS = COLOUR_POCKET_P.slice(0, 3);
const LAST_DROP = FIRST_DROPS.at(-1) ?? 0.17;
const MORE_UNTIL = 0.42;

export const CHAPTER_5_SHOTS: readonly PinShot[] = [
  {
    id: 'farbe.needle',
    section: 'colour',
    from: 0.02,
    to: COLOUR_NEEDLE_READY,
    seconds: 2,
    kind: 'flow',
    ease: 'inOutSine',
    fixedLength: true,
  },
  {
    id: 'farbe.drops',
    section: 'colour',
    from: COLOUR_NEEDLE_READY,
    to: LAST_DROP,
    seconds: 7.5,
    kind: 'flow',
    ease: 'inOutSine',
  },
  {
    id: 'farbe.more',
    section: 'colour',
    from: LAST_DROP,
    to: MORE_UNTIL,
    seconds: 4.5,
    kind: 'flow',
    ease: 'inQuad',
    card: { line: '18 Felder pro Pin.' },
  },
  {
    id: 'farbe.rest',
    section: 'colour',
    from: MORE_UNTIL,
    to: 0.78,
    seconds: 6,
    kind: 'flow',
  },
  {
    id: 'farbe.count',
    section: 'colour',
    from: 0.78,
    to: 1,
    seconds: 6,
    kind: 'read',
    hold: true,
  },
];
