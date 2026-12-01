import type { EightPlace } from '@furria/studio/practice-counts';

export const countsLabelOf = (place: EightPlace | null): string =>
  place === null ? 'Der Schritt beginnt gleich' : `Achter ${place.eight} von ${place.eights}`;
