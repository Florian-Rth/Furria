import type { StagePoint } from '@furria/studio/choreography-motion';
import { viewShareOf } from '@furria/studio/practice-stage';
import type { StageGridLine } from '@furria/studio/stage-grid';
import { snapLinesOf, stageGridOf } from '@furria/studio/stage-grid';
import type { StageNameSize } from '@furria/studio/stage-names';
import { stageNamesOf } from '@furria/studio/stage-names';
import type { StageShare } from '@furria/studio/stage-zoom';
import { QUARTER_GRID_ZOOM } from '@furria/studio/stage-zoom';
import type { PictureMoves } from '@furria/studio/step-pictures';
import { pointsOfSpots } from '@furria/studio/step-pictures';
import { stagePlaceTextOf } from '@furria/studio/studio-copy';
import type { StudioDot } from '@furria/studio/studio-dots';
import { studioDotsAt } from '@furria/studio/studio-dots';
import { draggedPointOf } from '@furria/studio/studio-edits';
import { useBoxSize } from '@furria/studio/use-box-size';
import type { StageGestures } from '@furria/studio/use-stage-gestures';
import { useStageGestures } from '@furria/studio/use-stage-gestures';
import { useRef, useState } from 'react';
import { useEditor } from '../edit-context';
import { FREE_SPOT, movedTextOf } from '../edit-copy';
import { useFormation } from '../formation-context';
import type { FormationEcho, FormationWay } from '../formation-view';
import {
  facingsAt,
  firstNamesOf,
  formationEchoesOf,
  formationWaysOf,
  pictureSceneOf,
  withMovesOf,
} from '../formation-view';

const DOT = 'dot:';
const NO_LIFT: ReadonlySet<number> = new Set();

interface HeldDrag {
  start: StageShare;
  primary: number;
  origins: ReadonlyMap<number, StagePoint>;
  moves: PictureMoves | null;
}

export interface FormationDot extends StudioDot {
  lifted: boolean;
}

export interface FormationName {
  key: string;
  x: number;
  y: number;
  dx: number;
  dy: number;
  name: string;
  free: boolean;
  selected: boolean;
  size: StageNameSize;
}

export interface FormationStage {
  gestures: StageGestures;
  dots: readonly FormationDot[];
  names: readonly FormationName[];
  ways: readonly FormationWay[];
  echoes: readonly FormationEcho[];
  grid: readonly StageGridLine[];
  measureRef: (node: HTMLDivElement | null) => void;
}

const spotOf = (id: string | null): number | null =>
  id?.startsWith(DOT) === true ? Number(id.slice(DOT.length)) : null;

export const useFormationStage = (): FormationStage => {
  const { studio, playback } = useEditor();
  const { stage, player, paths, ownSpotId } = playback;
  const { pictures, formation, wayStart, selection, place } = useFormation();
  const { picture } = pictures.current;
  const held = useRef<HeldDrag | null>(null);
  const [draft, setDraft] = useState<PictureMoves | null>(null);
  const [lifted, setLifted] = useState<ReadonlySet<number>>(NO_LIFT);
  const [snap, setSnap] = useState<StageShare | null>(null);
  const box = useBoxSize();
  const shown = withMovesOf(formation, draft);
  const scene = pictureSceneOf(studio.spots, ownSpotId, stage, shown, facingsAt(paths, picture.at));
  const ways = formationWaysOf(paths, picture, wayStart, draft, stage);
  const firstNames = firstNamesOf(studio.spots);
  const dots = studioDotsAt(scene, 0, selection.selected, false).map((dot) => ({
    ...dot,
    lifted: lifted.has(dot.spotId),
  }));
  const named = dots.map((dot) => {
    const firstName = firstNames.get(dot.spotId) ?? null;

    return {
      key: String(dot.spotId),
      x: dot.x,
      y: dot.y,
      name: firstName ?? FREE_SPOT,
      free: firstName === null,
      selected: dot.selected,
    };
  });
  const places = box.size === null ? null : stageNamesOf(named, box.size, 'large');
  const names = named.flatMap((spot) => {
    const tag = places?.get(spot.key);

    return tag === undefined ? [] : [{ ...spot, ...tag }];
  });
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
    onHold: (id) => {
      const spotId = spotOf(id);
      if (spotId !== null) {
        selection.hold(spotId);
      }
    },
    onDragStart: (id, share) => {
      const spotId = spotOf(id);
      if (spotId === null) {
        return false;
      }
      const grabbed = selection.grab(spotId);
      player.pause();
      held.current = {
        start: share,
        primary: spotId,
        origins: pointsOfSpots(formation, grabbed),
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
    measureRef: box.ref,
  };
};
