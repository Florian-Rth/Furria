import { describe, expect, it } from 'vitest';
import type { StagePoint } from './choreography-motion';
import { shortestAssignmentOf } from './shortest-assignment';

const at = (rightMetres: number, backMetres: number): StagePoint => ({ rightMetres, backMetres });

const totalWayOf = (
  from: readonly StagePoint[],
  to: readonly StagePoint[],
  assignment: readonly number[],
): number =>
  from.reduce((sum, origin, index) => {
    const target = to[assignment[index] ?? -1];

    return target === undefined
      ? Number.NaN
      : sum +
          Math.hypot(
            origin.rightMetres - target.rightMetres,
            origin.backMetres - target.backMetres,
          );
  }, 0);

const permutationsOf = (count: number): number[][] =>
  count === 0
    ? [[]]
    : permutationsOf(count - 1).flatMap((rest) =>
        Array.from({ length: count }, (_, place) => [
          ...rest.slice(0, place),
          count - 1,
          ...rest.slice(place),
        ]),
      );

const shortestByTryingAllOf = (from: readonly StagePoint[], to: readonly StagePoint[]): number =>
  Math.min(...permutationsOf(from.length).map((order) => totalWayOf(from, to, order)));

const crossesOf = (a: StagePoint, b: StagePoint, c: StagePoint, d: StagePoint): boolean => {
  const side = (p: StagePoint, q: StagePoint, r: StagePoint): number =>
    (q.rightMetres - p.rightMetres) * (r.backMetres - p.backMetres) -
    (q.backMetres - p.backMetres) * (r.rightMetres - p.rightMetres);

  return side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0;
};

const anyWaysCrossOf = (
  from: readonly StagePoint[],
  to: readonly StagePoint[],
  assignment: readonly number[],
): boolean =>
  from.some((origin, index) =>
    from.some((other, otherIndex) => {
      const target = to[assignment[index] ?? -1];
      const otherTarget = to[assignment[otherIndex] ?? -1];

      return (
        otherIndex > index &&
        target !== undefined &&
        otherTarget !== undefined &&
        crossesOf(origin, target, other, otherTarget)
      );
    }),
  );

describe('shortestAssignmentOf', () => {
  it.each([
    {
      case: 'three dancers swap sides into a line',
      from: [at(-2, 2), at(0, 4), at(2, 2)],
      to: [at(2, 3), at(0, 3), at(-2, 3)],
    },
    {
      case: 'five dancers from a block into a circle',
      from: [at(-1, 1), at(1, 1), at(-1, 3), at(1, 3), at(0, 2)],
      to: [at(0, 4), at(1.9, 2.6), at(1.2, 0.4), at(-1.2, 0.4), at(-1.9, 2.6)],
    },
    {
      case: 'six dancers scattered into a row across',
      from: [at(3, 1), at(-2, 4), at(0.5, 2), at(-3, 0.5), at(2, 5), at(-0.5, 3)],
      to: [at(-3.75, 3), at(-2.25, 3), at(-0.75, 3), at(0.75, 3), at(2.25, 3), at(3.75, 3)],
    },
    {
      case: 'seven dancers with two standing on one place',
      from: [at(0, 0), at(0, 0), at(4, 4), at(-4, 4), at(2, 1), at(-2, 1), at(0, 5)],
      to: [at(-3, 2), at(-2, 2), at(-1, 2), at(0, 2), at(1, 2), at(2, 2), at(3, 2)],
    },
  ])('finds the shortest total way when $case', ({ from, to }) => {
    const assignment = shortestAssignmentOf(from, to);

    expect(new Set(assignment).size).toBe(from.length);
    expect(totalWayOf(from, to, assignment)).toBeCloseTo(shortestByTryingAllOf(from, to), 9);
  });

  it.each([
    {
      case: 'a crossed group into a line',
      from: [at(4, 1), at(-4, 1), at(3, 5), at(-3, 5), at(0, 3), at(1, 0.5), at(-1, 0.5)],
      to: [at(-4.5, 3), at(-3, 3), at(-1.5, 3), at(0, 3), at(1.5, 3), at(3, 3), at(4.5, 3)],
    },
    {
      case: 'a line into a circle',
      from: [at(-3, 3), at(-2, 3), at(-1, 3), at(0, 3), at(1, 3), at(2, 3), at(3, 3), at(4, 3)],
      to: [
        at(0, 1),
        at(1.41, 1.59),
        at(2, 3),
        at(1.41, 4.41),
        at(0, 5),
        at(-1.41, 4.41),
        at(-2, 3),
        at(-1.41, 1.59),
      ],
    },
    {
      case: 'a circle into a line',
      from: [
        at(0, 0.5),
        at(1.47, 0.98),
        at(2.38, 2.23),
        at(2.38, 3.77),
        at(1.47, 5.02),
        at(0, 5.5),
        at(-1.47, 5.02),
        at(-2.38, 3.77),
        at(-2.38, 2.23),
        at(-1.47, 0.98),
      ],
      to: [
        at(-4.5, 1),
        at(-3.5, 1),
        at(-2.5, 1),
        at(-1.5, 1),
        at(-0.5, 1),
        at(0.5, 1),
        at(1.5, 1),
        at(2.5, 1),
        at(3.5, 1),
        at(4.5, 1),
      ],
    },
  ])('lets no two straight ways cross for $case', ({ from, to }) => {
    expect(anyWaysCrossOf(from, to, shortestAssignmentOf(from, to))).toBe(false);
  });

  it('places fewer dancers than places on the nearest places', () => {
    expect(shortestAssignmentOf([at(3, 1), at(-3, 1)], [at(-3, 0), at(0, 0), at(3, 0)])).toEqual([
      2, 0,
    ]);
  });

  it('assigns nobody when there are more dancers than places', () => {
    expect(shortestAssignmentOf([at(0, 0), at(1, 1)], [at(0, 0)])).toEqual([-1, -1]);
  });

  it('assigns a dozen scattered dancers into a block without crossings', () => {
    const from = [
      at(-4, 0.5),
      at(3.5, 5),
      at(0.5, 2.5),
      at(-2, 6),
      at(4, 1),
      at(-0.5, 4),
      at(2, 0),
      at(-3.5, 3),
      at(1, 5.5),
      at(3, 3),
      at(-1.5, 1.5),
      at(0, 6.5),
    ];
    const to = [
      at(-1.5, 2),
      at(-0.5, 2),
      at(0.5, 2),
      at(1.5, 2),
      at(-1.5, 3),
      at(-0.5, 3),
      at(0.5, 3),
      at(1.5, 3),
      at(-1.5, 4),
      at(-0.5, 4),
      at(0.5, 4),
      at(1.5, 4),
    ];

    expect(anyWaysCrossOf(from, to, shortestAssignmentOf(from, to))).toBe(false);
  });
});
