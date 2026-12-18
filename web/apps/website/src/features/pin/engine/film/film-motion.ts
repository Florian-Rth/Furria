import type { FilmShot } from './film-dwell';

export const WARP_EASE_SECONDS = 0.35;

const rawMotionAt = (shot: FilmShot, time: number): number => {
  let real = 0;
  for (const span of shot.warp) {
    const length = (span.to - span.from) * span.factor;
    if (time <= real + length) {
      return span.from + (time - real) / span.factor;
    }
    real += length;
  }
  return shot.motion;
};

const motionAreaTo = (shot: FilmShot, time: number): number => {
  let real = 0;
  let area = 0;
  for (const span of shot.warp) {
    const length = (span.to - span.from) * span.factor;
    if (time <= real + length) {
      const into = time - real;
      return area + span.from * into + (into * into) / (2 * span.factor);
    }
    area += (length * (span.from + span.to)) / 2;
    real += length;
  }
  return area + shot.motion * (time - real);
};

export const motionAt = (shot: FilmShot, time: number): number => {
  const half = Math.min(WARP_EASE_SECONDS, time, shot.duration - time);
  if (shot.warp.length < 2 || half <= 0) {
    return rawMotionAt(shot, time);
  }
  return (motionAreaTo(shot, time + half) - motionAreaTo(shot, time - half)) / (2 * half);
};
