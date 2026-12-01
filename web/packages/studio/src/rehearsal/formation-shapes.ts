import type { StagePoint } from '../models/choreography-motion';
import { shortestAssignmentOf } from '../models/shortest-assignment';
import type { ArrangeAxis, StageSize } from '../models/studio-formation';
import { alignedOf, distributedOf, mirroredOf, presetPointsOf } from '../models/studio-formation';
import { pointsOfSpots } from './step-pictures';

export type FormationShape = 'line' | 'circle' | 'block' | 'rowAcross' | 'rowDeep' | 'mirror';

const LEAST_PLACED: Record<FormationShape, number> = {
  line: 0,
  circle: 0,
  block: 0,
  rowAcross: 2,
  rowDeep: 2,
  mirror: 1,
};

export interface ShapeSpots {
  spotIds: readonly number[];
  current: ReadonlyMap<number, StagePoint>;
  wayStart: ReadonlyMap<number, StagePoint>;
}

interface Origin {
  spotId: number;
  point: StagePoint;
}

const placedIdsOf = (spots: ShapeSpots): number[] =>
  spots.spotIds.filter((spotId) => spots.current.has(spotId));

const rowOf = (spots: ShapeSpots, axis: ArrangeAxis, stage: StageSize): StagePoint[] =>
  distributedOf(
    alignedOf([...pointsOfSpots(spots.current, placedIdsOf(spots)).values()], axis, stage),
    axis,
    stage,
  );

const shapedIdsOf = (shape: FormationShape, spots: ShapeSpots): readonly number[] =>
  shape === 'rowAcross' || shape === 'rowDeep' ? placedIdsOf(spots) : spots.spotIds;

const targetsOf = (
  shape: Exclude<FormationShape, 'mirror'>,
  spots: ShapeSpots,
  stage: StageSize,
): StagePoint[] => {
  switch (shape) {
    case 'rowAcross':
      return rowOf(spots, 'across', stage);
    case 'rowDeep':
      return rowOf(spots, 'deep', stage);
    case 'line':
    case 'circle':
    case 'block':
      return presetPointsOf(shape, spots.spotIds.length, stage);
  }
};

const mirroredFormationOf = (spots: ShapeSpots): Map<number, StagePoint> =>
  new Map(
    [...pointsOfSpots(spots.current, placedIdsOf(spots))].map(([spotId, point]) => [
      spotId,
      mirroredOf(point),
    ]),
  );

const originsOf = (spotIds: readonly number[], spots: ShapeSpots): Origin[] =>
  spotIds.flatMap((spotId) => {
    const point = spots.wayStart.get(spotId) ?? spots.current.get(spotId);

    return point === undefined ? [] : [{ spotId, point }];
  });

export const shapeFitsOf = (shape: FormationShape, spots: ShapeSpots): boolean =>
  spots.spotIds.length > 0 && placedIdsOf(spots).length >= LEAST_PLACED[shape];

export const shapedFormationOf = (
  shape: FormationShape,
  spots: ShapeSpots,
  stage: StageSize,
): Map<number, StagePoint> => {
  if (shape === 'mirror') {
    return mirroredFormationOf(spots);
  }

  const shaped = shapedIdsOf(shape, spots);
  const targets = targetsOf(shape, spots, stage);
  const origins = originsOf(shaped, spots);
  const assignment = shortestAssignmentOf(
    origins.map((origin) => origin.point),
    targets,
  );
  const taken = new Set(assignment);
  const leftOver = targets.filter((_, index) => !taken.has(index));
  const withOrigin = new Set(origins.map((origin) => origin.spotId));
  const unplaced = shaped.filter((spotId) => !withOrigin.has(spotId));
  const placed = origins.flatMap((origin, index) => {
    const target = targets[assignment[index] ?? -1];

    return target === undefined ? [] : [[origin.spotId, target] as const];
  });
  const filled = unplaced.flatMap((spotId, index) => {
    const target = leftOver[index];

    return target === undefined ? [] : [[spotId, target] as const];
  });

  return new Map([...placed, ...filled]);
};
