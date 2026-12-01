import type { HitTarget } from '../gestures/hit-priority';

export interface CentreTarget {
  key: string;
  seconds: number;
  until: number;
  lane: string;
}

export interface CentreTaps {
  targets: readonly CentreTarget[];
  onTap: (key: string) => void;
}

export interface LaneBand {
  top: number;
  height: number;
}

export const targetHitsOf = (
  targets: readonly CentreTarget[],
  offset: number,
  pxPerSecond: number,
  bands: ReadonlyMap<string, LaneBand>,
): HitTarget<string>[] =>
  targets.flatMap((target) => {
    const band = bands.get(target.lane);
    if (band === undefined) {
      return [];
    }

    return [
      {
        id: target.key,
        x: offset + target.seconds * pxPerSecond,
        y: band.top,
        width: Math.max(0, (target.until - target.seconds) * pxPerSecond),
        height: band.height,
        priority: 0,
        selected: false,
      },
    ];
  });
