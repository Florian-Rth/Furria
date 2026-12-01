import { describe, expect, it } from 'vitest';
import type { StagePoint } from '../models/choreography-motion';
import type { ShapeSpots } from './formation-shapes';
import { shapedFormationOf, shapeFitsOf } from './formation-shapes';

const stage = { widthMetres: 10, depthMetres: 8 };

const at = (rightMetres: number, backMetres: number): StagePoint => ({ rightMetres, backMetres });

const placesOf = (formation: ReadonlyMap<number, StagePoint>): [number, number, number][] =>
  [...formation]
    .map(([spotId, point]): [number, number, number] => [
      spotId,
      point.rightMetres,
      point.backMetres,
    ])
    .toSorted((left, right) => left[0] - right[0]);

describe('shapedFormationOf', () => {
  it('sends every dancer the shortest way into a line instead of by spot number', () => {
    const spots: ShapeSpots = {
      spotIds: [1, 2, 3],
      current: new Map([
        [1, at(2, 6)],
        [2, at(0, 6)],
        [3, at(-2, 6)],
      ]),
      wayStart: new Map([
        [1, at(2, 4)],
        [2, at(0, 4)],
        [3, at(-2, 4)],
      ]),
    };

    expect(placesOf(shapedFormationOf('line', spots, stage))).toEqual([
      [1, 1.5, 4],
      [2, 0, 4],
      [3, -1.5, 4],
    ]);
  });

  it('measures the ways from the picture itself when no way leads into it', () => {
    const spots: ShapeSpots = {
      spotIds: [1, 2],
      current: new Map([
        [1, at(3, 4)],
        [2, at(-3, 4)],
      ]),
      wayStart: new Map(),
    };

    expect(placesOf(shapedFormationOf('line', spots, stage))).toEqual([
      [1, 0.75, 4],
      [2, -0.75, 4],
    ]);
  });

  it('gives a dancer without any place the place left over', () => {
    const spots: ShapeSpots = {
      spotIds: [1, 2, 3],
      current: new Map([
        [2, at(-2, 4)],
        [3, at(2, 4)],
      ]),
      wayStart: new Map(),
    };

    expect(placesOf(shapedFormationOf('line', spots, stage))).toEqual([
      [1, 0, 4],
      [2, -1.5, 4],
      [3, 1.5, 4],
    ]);
  });

  it.each([
    {
      shape: 'rowAcross' as const,
      expected: [
        [1, -2, 2],
        [2, 0.5, 2],
        [3, 3, 2],
      ],
    },
    {
      shape: 'rowDeep' as const,
      expected: [
        [1, 0.75, 1],
        [2, 0.75, 4],
        [3, 0.75, 2.5],
      ],
    },
  ])(
    'lines placed dancers up in a $shape row and leaves the unplaced out',
    ({ shape, expected }) => {
      const spots: ShapeSpots = {
        spotIds: [1, 2, 3, 4],
        current: new Map([
          [1, at(-2, 1)],
          [2, at(1, 3)],
          [3, at(3, 2)],
        ]),
        wayStart: new Map(),
      };

      expect(placesOf(shapedFormationOf(shape, spots, stage))).toEqual(expected);
    },
  );

  it('mirrors every placed dancer onto the other side of their own place', () => {
    const spots: ShapeSpots = {
      spotIds: [1, 2, 3],
      current: new Map([
        [1, at(-2, 1)],
        [2, at(2, 1)],
      ]),
      wayStart: new Map([
        [1, at(2, 1)],
        [2, at(-2, 1)],
      ]),
    };

    expect(placesOf(shapedFormationOf('mirror', spots, stage))).toEqual([
      [1, 2, 1],
      [2, -2, 1],
    ]);
  });
});

describe('shapeFitsOf', () => {
  it.each([
    { shape: 'line' as const, placedIds: [], fits: true },
    { shape: 'circle' as const, placedIds: [], fits: true },
    { shape: 'rowAcross' as const, placedIds: [2], fits: false },
    { shape: 'rowDeep' as const, placedIds: [1, 3], fits: true },
    { shape: 'mirror' as const, placedIds: [], fits: false },
    { shape: 'mirror' as const, placedIds: [3], fits: true },
  ])('$shape with placed spots $placedIds of three fits: $fits', ({ shape, placedIds, fits }) => {
    const spots: ShapeSpots = {
      spotIds: [1, 2, 3],
      current: new Map(placedIds.map((spotId) => [spotId, at(spotId, 2)])),
      wayStart: new Map(),
    };

    expect(shapeFitsOf(shape, spots)).toBe(fits);
  });

  it('fits no shape without any spot', () => {
    expect(shapeFitsOf('line', { spotIds: [], current: new Map(), wayStart: new Map() })).toBe(
      false,
    );
  });
});
