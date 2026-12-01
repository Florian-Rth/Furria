import { stageGridOf } from '@furria/studio/stage-grid';
import { QUARTER_GRID_ZOOM } from '@furria/studio/stage-zoom';
import type { StudioDot } from '@furria/studio/studio-dots';
import { studioDotsAt } from '@furria/studio/studio-dots';
import { usePlaybackSeconds } from '@furria/studio/use-playback-seconds';
import { useStageGestures } from '@furria/studio/use-stage-gestures';
import { useEditor } from '../edit-context';
import { useFormation } from '../formation-context';
import type { FormationEcho, WayLine } from '../formation-view';
import { formationEchoesOf, formationWaysOf, pickedWaysOf } from '../formation-view';
import type { EditStageCanvas } from './use-edit-stage-names';
import { useEditStageNames } from './use-edit-stage-names';

const DOT = 'dot:';
const IGNORE = (): void => undefined;
const NO_DRAG = (): boolean => false;
const NO_READOUT = (): null => null;

export interface WalkStage extends EditStageCanvas {
  dots: readonly StudioDot[];
  ways: readonly WayLine[];
  echoes: readonly FormationEcho[];
}

const spotOf = (id: string | null): number | null =>
  id?.startsWith(DOT) === true ? Number(id.slice(DOT.length)) : null;

export const useWalkStage = (): WalkStage => {
  const { studio, playback } = useEditor();
  const { stage, player, paths, ownSpotId } = playback;
  const { pictures, selection } = useFormation();
  const { picture } = pictures.current;
  const seconds = usePlaybackSeconds(player);
  const dots = studioDotsAt(
    { paths, spots: studio.spots, ownSpotId, stage },
    seconds,
    selection.selected,
    false,
  );
  const { names, measureRef } = useEditStageNames(dots);
  const ways = pickedWaysOf(
    formationWaysOf(paths, picture, pictures.steps, null, stage),
    selection.selected,
  );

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
    onHold: IGNORE,
    onDragStart: NO_DRAG,
    onDrag: NO_READOUT,
    onDragEnd: IGNORE,
    onDragCancel: IGNORE,
  });

  return {
    gestures,
    dots,
    names,
    ways,
    echoes: formationEchoesOf(ways),
    grid: stageGridOf(stage, gestures.zoom >= QUARTER_GRID_ZOOM),
    measureRef,
  };
};
