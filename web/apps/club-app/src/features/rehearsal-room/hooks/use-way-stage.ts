import type { SpotPath } from '@furria/studio/choreography-motion';
import { viewShareOf } from '@furria/studio/practice-stage';
import { stageGridOf } from '@furria/studio/stage-grid';
import { QUARTER_GRID_ZOOM } from '@furria/studio/stage-zoom';
import type { StudioDot } from '@furria/studio/studio-dots';
import { studioDotsAt } from '@furria/studio/studio-dots';
import { usePlaybackSeconds } from '@furria/studio/use-playback-seconds';
import { useStageGestures } from '@furria/studio/use-stage-gestures';
import { useEditor } from '../edit-context';
import { useFormation } from '../formation-context';
import type { WayHandle, WayHandleRef, WayLine } from '../formation-view';
import { formationWaysOf, pickedWaysOf, sharesOfPoints, wayHandlesOf } from '../formation-view';
import type { EditStageCanvas } from './use-edit-stage-names';
import { useEditStageNames } from './use-edit-stage-names';
import { useWayBend } from './use-way-bend';
import { useWayDrawing } from './use-way-drawing';

const DOT = 'dot:';
const BEND = 'bend:';

export interface WayStage extends EditStageCanvas {
  dots: readonly StudioDot[];
  ways: readonly WayLine[];
  handles: readonly WayHandle[];
}

const idOf = (prefix: string, id: string | null): number | null =>
  id?.startsWith(prefix) === true ? Number(id.slice(prefix.length)) : null;

const handleRefOf = (id: string | null): WayHandleRef | null => {
  if (id?.startsWith(BEND) !== true) {
    return null;
  }
  const [spotId, index] = id.slice(BEND.length).split(':').map(Number);

  return spotId === undefined || index === undefined ? null : { spotId, index };
};

const withPathOf = (paths: readonly SpotPath[], bentPath: SpotPath | null): SpotPath[] =>
  paths.map((path) => (path.spotId === bentPath?.spotId ? bentPath : path));

export const useWayStage = (): WayStage => {
  const { studio, playback } = useEditor();
  const { stage, player, paths, ownSpotId } = playback;
  const { pictures, selection, drawingSpotId } = useFormation();
  const { picture } = pictures.current;
  const seconds = usePlaybackSeconds(player);
  const drawing = useWayDrawing();
  const bend = useWayBend();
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
  const stageNames = useEditStageNames(dots);
  const undrawn = shown.filter((path) => path.spotId !== drawingSpotId);
  const drawn: WayLine[] =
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
    ...pickedWaysOf(
      formationWaysOf(undrawn, picture, pictures.steps, null, stage),
      selection.selected,
    ),
    ...drawn,
  ];
  const held =
    bend.bent === null ? null : { spotId: bend.bent.path.spotId, index: bend.bent.index };
  const handles =
    drawingSpotId === null ? wayHandlesOf(shown, selection.selected, picture, stage, held) : [];

  const gestures = useStageGestures({
    targets: () => [
      ...handles.map((handle) => ({
        id: `${BEND}${handle.key}`,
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
      if (handleRefOf(id) === null) {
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
      const grabbed = handleRefOf(id);
      const path = shown.find((candidate) => candidate.spotId === grabbed?.spotId);
      if (grabbed !== null && path !== undefined) {
        bend.grab(path, grabbed.index);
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
    names: stageNames.names,
    ways,
    handles,
    grid: stageGridOf(stage, gestures.zoom >= QUARTER_GRID_ZOOM),
    measureRef: stageNames.measureRef,
  };
};
