import type { StagePoint } from '@furria/studio/choreography-motion';
import type { TimelineRange } from '@furria/studio/music-timeline';
import type { StageShare } from '@furria/studio/stage-zoom';
import { pathKeyframesOf, poseOf } from '@furria/studio/step-pictures';
import type { WaySample } from '@furria/studio/step-ways';
import { drawnTrackOf } from '@furria/studio/step-ways';
import { freePointOf } from '@furria/studio/studio-edits';
import { sameTrack } from '@furria/studio/studio-movement';
import { useEffect, useRef, useState } from 'react';
import { useEditor } from '../edit-context';
import { drawnTextOf } from '../edit-copy';
import { useFormation } from '../formation-context';

const DRAW_RATE = 0.5;
const NEAR_METRES = 0.02;
const NEAR_SECONDS = 0.1;
const AT_WALK_START_SECONDS = 0.1;
const NO_POINTS: readonly StagePoint[] = [];

interface Drawing {
  spotId: number;
  origin: StagePoint;
  from: StageShare | null;
  samples: WaySample[];
  rate: number;
  loop: TimelineRange | null;
}

export interface WayDrawing {
  points: readonly StagePoint[];
  begin: (spotId: number) => boolean;
  grab: (spotId: number, share: StageShare) => boolean;
  draw: (share: StageShare) => void;
  finish: () => void;
  cancel: () => void;
}

export const useWayDrawing = (): WayDrawing => {
  const { studio, playback } = useEditor();
  const { player, paths, stage } = playback;
  const { pictures, walkWindow, selection, firstNames, drawingSpotId, markDrawing, commit } =
    useFormation();
  const { picture } = pictures.current;
  const drawing = useRef<Drawing | null>(null);
  const [points, setPoints] = useState<readonly StagePoint[]>(NO_POINTS);

  const restored = (held: Drawing): void => {
    player.pause();
    player.setRate(held.rate);
    player.setLoop(held.loop);
    if (walkWindow !== null) {
      player.seek(walkWindow.start);
    }
    setPoints(NO_POINTS);
    markDrawing(null);
  };

  const finish = (): void => {
    const held = drawing.current;
    drawing.current = null;
    if (held === null) {
      return;
    }
    if (walkWindow === null) {
      restored(held);
      return;
    }
    const last = held.samples.at(-1);
    const samples =
      last === undefined
        ? held.samples
        : [
            ...held.samples,
            { seconds: Math.min(player.position(), walkWindow.end), point: last.point },
          ];
    restored(held);
    const keyframes = pathKeyframesOf(paths, held.spotId);
    const track = drawnTrackOf(keyframes, picture, pictures.steps, samples, walkWindow);
    if (!sameTrack(track, keyframes)) {
      const number = studio.spots.find((spot) => spot.spotId === held.spotId)?.number ?? 0;
      commit(
        new Map([[held.spotId, track]]),
        drawnTextOf(number, firstNames.get(held.spotId) ?? null),
      );
    }
  };

  const cancel = (): void => {
    const held = drawing.current;
    drawing.current = null;
    if (held !== null) {
      restored(held);
    }
  };

  const begin = (spotId: number): boolean => {
    if (drawing.current !== null) {
      return drawing.current.spotId === spotId;
    }
    const startPose =
      walkWindow === null ? null : poseOf(pathKeyframesOf(paths, spotId), walkWindow.start);
    const state = player.state();
    if (walkWindow === null || startPose === null || state.load !== 'ready') {
      return false;
    }
    player.pause();
    if (Math.abs(player.position() - walkWindow.start) > AT_WALK_START_SECONDS) {
      player.seek(walkWindow.start);
      return false;
    }
    player.setLoop(null);
    player.setRate(DRAW_RATE);
    player.seek(walkWindow.start);
    drawing.current = {
      spotId,
      origin: startPose.position,
      from: null,
      samples: [{ seconds: walkWindow.start, point: startPose.position }],
      rate: state.rate,
      loop: state.loop,
    };
    setPoints([startPose.position]);
    selection.pick(spotId);
    markDrawing(spotId);
    player.play();
    return true;
  };

  const cancelOnLeave = useRef(cancel);

  useEffect(() => {
    cancelOnLeave.current = cancel;
  });

  useEffect(
    () => () => {
      cancelOnLeave.current();
    },
    [],
  );

  useEffect(() => {
    if (
      drawing.current !== null &&
      (walkWindow === null || player.position() >= walkWindow.end || !player.state().playing)
    ) {
      finish();
    }
  });

  return {
    points: drawingSpotId === null ? NO_POINTS : points,
    begin,
    grab: (spotId, share) => {
      if (!begin(spotId) || drawing.current === null) {
        return false;
      }
      drawing.current.from = share;
      return true;
    },
    draw: (share) => {
      const held = drawing.current;
      if (held === null) {
        return;
      }
      const from = held.from ?? share;
      const point = freePointOf(held.origin, { x: share.x - from.x, y: share.y - from.y }, stage);
      const seconds = player.position();
      const last = held.samples.at(-1);
      if (
        last !== undefined &&
        seconds - last.seconds < NEAR_SECONDS &&
        Math.hypot(
          point.rightMetres - last.point.rightMetres,
          point.backMetres - last.point.backMetres,
        ) < NEAR_METRES
      ) {
        return;
      }
      held.samples.push({ seconds, point });
      setPoints(held.samples.map((sample) => sample.point));
    },
    finish,
    cancel,
  };
};
