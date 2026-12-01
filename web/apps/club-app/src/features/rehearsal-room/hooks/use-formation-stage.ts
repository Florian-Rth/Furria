import type { StagePoint } from '@furria/studio/choreography-motion';
import { viewShareOf } from '@furria/studio/practice-stage';
import { snapLinesOf, stageGridOf } from '@furria/studio/stage-grid';
import type { StageShare } from '@furria/studio/stage-zoom';
import { QUARTER_GRID_ZOOM } from '@furria/studio/stage-zoom';
import type { PictureMoves } from '@furria/studio/step-pictures';
import { pointsOfSpots } from '@furria/studio/step-pictures';
import { stagePlaceTextOf } from '@furria/studio/studio-copy';
import type { StudioDot } from '@furria/studio/studio-dots';
import { studioDotsAt } from '@furria/studio/studio-dots';
import { draggedPointOf } from '@furria/studio/studio-edits';
import { usePlaybackSeconds } from '@furria/studio/use-playback-seconds';
import { useStageGestures } from '@furria/studio/use-stage-gestures';
import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { useEditor } from '../edit-context';
import { movedTextOf } from '../edit-copy';
import { useFormation } from '../formation-context';
import type { FormationEcho, FormationWay } from '../formation-view';
import {
  facingsAt,
  formationEchoesOf,
  formationWaysOf,
  pictureAtLineOf,
  pictureSceneOf,
  waitingFormationOf,
  withMovesOf,
} from '../formation-view';
import type { EditStageCanvas } from './use-edit-stage-names';
import { useEditStageNames } from './use-edit-stage-names';

const DOT = 'dot:';
const NO_LIFT: ReadonlySet<number> = new Set();
const NO_WAYS: readonly FormationWay[] = [];
const IGNORE_HOLD = (): void => undefined;

interface HeldDrag {
  start: StageShare;
  primary: number;
  origins: ReadonlyMap<number, StagePoint>;
  moves: PictureMoves | null;
}

export interface FormationDot extends StudioDot {
  lifted: boolean;
}

export interface FormationStage extends EditStageCanvas {
  dots: readonly FormationDot[];
  ways: readonly FormationWay[];
  echoes: readonly FormationEcho[];
}

const spotOf = (id: string | null): number | null =>
  id?.startsWith(DOT) === true ? Number(id.slice(DOT.length)) : null;

export const useFormationStage = (): FormationStage => {
  const { studio, playback, practice } = useEditor();
  const { stage, player, paths, ownSpotId } = playback;
  const { pictures, formation, spotIds, selection, place, showAtLine } = useFormation();
  const { picture } = pictures.current;
  const { playing } = practice;
  const seconds = usePlaybackSeconds(player);
  const lineStepId = pictureAtLineOf(pictures, seconds).picture.stepId;
  const followLine = useEffectEvent(showAtLine);

  useEffect(() => {
    if (playing && lineStepId !== picture.stepId) {
      followLine();
    }
  }, [playing, lineStepId, picture.stepId]);

  const held = useRef<HeldDrag | null>(null);
  const [draft, setDraft] = useState<PictureMoves | null>(null);
  const [lifted, setLifted] = useState<ReadonlySet<number>>(NO_LIFT);
  const [snap, setSnap] = useState<StageShare | null>(null);
  const shown = withMovesOf(formation, draft);
  const waiting = waitingFormationOf(spotIds, shown, stage);
  const reachable = new Map([...waiting, ...formation]);
  const scene = pictureSceneOf(
    studio.spots,
    ownSpotId,
    stage,
    new Map([...waiting, ...shown]),
    facingsAt(paths, picture.at),
  );
  const ways = playing ? NO_WAYS : formationWaysOf(paths, picture, pictures.steps, draft, stage);
  const stillDots = studioDotsAt(scene, 0, selection.selected, false).map((dot) => ({
    ...dot,
    dimmed: waiting.has(dot.spotId),
    lifted: lifted.has(dot.spotId),
  }));
  const liveDots = studioDotsAt(
    { paths, spots: studio.spots, ownSpotId, stage },
    seconds,
    selection.selected,
    false,
  ).map((dot) => ({ ...dot, lifted: false }));
  const dots = playing ? liveDots : stillDots;
  const { names, measureRef } = useEditStageNames(dots);
  const released = (): void => {
    held.current = null;
    setDraft(null);
    setLifted(NO_LIFT);
    setSnap(null);
  };

  const gestures = useStageGestures({
    targets: () =>
      dots.map((dot) => ({
        id: `${DOT}${dot.spotId}`,
        x: dot.x,
        y: dot.y,
        selected: dot.selected,
        priority: 0,
      })),
    onTap: (id) => {
      selection.tap(spotOf(id));
    },
    onHold: IGNORE_HOLD,
    onDragStart: (id, share) => {
      const spotId = spotOf(id);
      if (spotId === null || playing) {
        return false;
      }
      const grabbed = selection.grab(spotId);
      held.current = {
        start: share,
        primary: spotId,
        origins: pointsOfSpots(reachable, grabbed),
        moves: null,
      };
      setLifted(new Set(grabbed));
      return true;
    },
    onDrag: (share) => {
      const drag = held.current;
      if (drag === null) {
        return null;
      }
      const delta = { x: share.x - drag.start.x, y: share.y - drag.start.y };
      const moves = new Map(
        [...drag.origins].map(([spotId, origin]) => [spotId, draggedPointOf(origin, delta, stage)]),
      );
      drag.moves = moves;
      setDraft(moves);
      const point = moves.get(drag.primary) ?? null;
      setSnap(point === null ? null : viewShareOf(point, stage));

      return point === null ? null : stagePlaceTextOf(point.rightMetres, point.backMetres);
    },
    onDragEnd: () => {
      const moves = held.current?.moves ?? null;
      released();
      if (moves !== null) {
        place(moves, movedTextOf(moves.size));
      }
    },
    onDragCancel: released,
  });

  return {
    gestures,
    dots,
    names,
    ways,
    echoes: formationEchoesOf(ways),
    grid: [...stageGridOf(stage, gestures.zoom >= QUARTER_GRID_ZOOM), ...snapLinesOf(snap)],
    measureRef,
  };
};
