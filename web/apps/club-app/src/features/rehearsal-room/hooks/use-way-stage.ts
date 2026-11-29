import type { SpotPath } from '@furria/studio/choreography-motion';
import { viewShareOf } from '@furria/studio/practice-stage';
import type { StageGridLine } from '@furria/studio/stage-grid';
import { stageGridOf } from '@furria/studio/stage-grid';
import { QUARTER_GRID_ZOOM } from '@furria/studio/stage-zoom';
import type { StudioDot } from '@furria/studio/studio-dots';
import { studioDotsAt } from '@furria/studio/studio-dots';
import { useBoxSize } from '@furria/studio/use-box-size';
import { usePlaybackSeconds } from '@furria/studio/use-playback-seconds';
import type { StageGestures } from '@furria/studio/use-stage-gestures';
import { useStageGestures } from '@furria/studio/use-stage-gestures';
import type { KkStageInkLineKind } from '@furria/ui/KkStageInk';
import { useEditor } from '../edit-context';
import { useFormation } from '../formation-context';
import type { FormationName, FormationWay, WayHandle } from '../formation-view';
import { formationNamesOf, formationWaysOf, sharesOfPoints, wayHandlesOf } from '../formation-view';
import { useWayBend } from './use-way-bend';
import { useWayDrawing } from './use-way-drawing';

const DOT = 'dot:';
const BEND = 'bend:';

export interface WayStageLine extends FormationWay {
  kind: KkStageInkLineKind;
}

export interface WayStage {
  gestures: StageGestures;
  dots: readonly StudioDot[];
  names: readonly FormationName[];
  ways: readonly WayStageLine[];
  handles: readonly WayHandle[];
  grid: readonly StageGridLine[];
  measureRef: (node: HTMLDivElement | null) => void;
}

const idOf = (prefix: string, id: string | null): number | null =>
  id?.startsWith(prefix) === true ? Number(id.slice(prefix.length)) : null;

const withPathOf = (paths: readonly SpotPath[], bentPath: SpotPath | null): SpotPath[] =>
  paths.map((path) => (path.spotId === bentPath?.spotId ? bentPath : path));

export const useWayStage = (): WayStage => {
  const { studio, playback } = useEditor();
  const { stage, player, paths, ownSpotId } = playback;
  const { pictures, wayStart, selection, firstNames, drawingSpotId } = useFormation();
  const { picture } = pictures.current;
  const seconds = usePlaybackSeconds(player);
  const drawing = useWayDrawing();
  const bend = useWayBend();
  const box = useBoxSize();
  const shown = withPathOf(paths, bend.bent?.path ?? null);
  const drawnPoint = drawing.points.at(-1);
  const drawnShare = drawnPoint === undefined ? null : viewShareOf(drawnPoint, stage);
  const dots = studioDotsAt(
    { paths: shown, spots: studio.spots, ownSpotId, stage },
    seconds,
    selection.selected,
    false,
  ).map((dot) =>
    dot.spotId === drawingSpotId && drawnShare !== null
      ? { ...dot, x: drawnShare.x, y: drawnShare.y }
      : dot,
  );
  const singlePath = shown.find((path) => path.spotId === selection.single) ?? null;
  const undrawn = shown.filter((path) => path.spotId !== drawingSpotId);
  const drawn: WayStageLine[] =
    drawingSpotId === null
      ? []
      : [
          {
            key: String(drawingSpotId),
            points: sharesOfPoints(drawing.points, stage),
            kind: 'picked',
          },
        ];
  const ways = [
    ...formationWaysOf(undrawn, picture, wayStart, null, stage).map(
      (way): WayStageLine => ({
        ...way,
        kind: selection.selected.includes(Number(way.key)) ? 'picked' : 'rest',
      }),
    ),
    ...drawn,
  ];
  const handles =
    drawingSpotId === null && singlePath !== null
      ? wayHandlesOf(singlePath.keyframes, picture, stage, bend.bent?.index ?? null)
      : [];

  const gestures = useStageGestures({
    targets: () => [
      ...handles.map((handle) => ({
        id: `${BEND}${handle.index}`,
        x: handle.x,
        y: handle.y,
        selected: true,
        priority: 1,
      })),
      ...dots.map((dot) => ({
        id: `${DOT}${dot.spotId}`,
        x: dot.x,
        y: dot.y,
        selected: dot.selected,
        priority: 0,
      })),
    ],
    onTap: (id) => {
      if (idOf(BEND, id) === null) {
        selection.tap(idOf(DOT, id));
      }
    },
    onHold: (id) => {
      const spotId = idOf(DOT, id);
      if (spotId !== null) {
        drawing.begin(spotId);
      }
    },
    onHoldEnd: drawing.finish,
    onDragStart: (id, share) => {
      const index = idOf(BEND, id);
      if (index !== null && singlePath !== null) {
        bend.grab(singlePath, index);
        return true;
      }
      const spotId = idOf(DOT, id);

      return spotId !== null && drawing.grab(spotId, share);
    },
    onDrag: (share) => {
      bend.drag(share);
      drawing.draw(share);
      return null;
    },
    onDragEnd: () => {
      if (!bend.release()) {
        drawing.finish();
      }
    },
    onDragCancel: () => {
      if (!bend.cancel()) {
        drawing.cancel();
      }
    },
  });

  return {
    gestures,
    dots,
    names: formationNamesOf(dots, firstNames, box.size),
    ways,
    handles,
    grid: stageGridOf(stage, gestures.zoom >= QUARTER_GRID_ZOOM),
    measureRef: box.ref,
  };
};
