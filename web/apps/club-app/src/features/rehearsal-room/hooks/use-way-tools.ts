import type { TimedKeyframe } from '@furria/studio/choreography-motion';
import { pathKeyframesOf } from '@furria/studio/step-pictures';
import { isStraightWayOf, straightTrackOf } from '@furria/studio/step-ways';
import { sameTrack } from '@furria/studio/studio-movement';
import type { KkRehearsalEditorTone } from '@furria/ui/KkRehearsalEditor';
import { useEditor } from '../edit-context';
import {
  drawingFactOf,
  straightenedTextOf,
  WAY_HINT,
  wayStillLabelOf,
  wayTitleOf,
} from '../edit-copy';
import { useFormation } from '../formation-context';
import type { FormationPicked, RailStill } from '../formation-view';
import { pickedOf, railStillOf } from '../formation-view';

export interface WayFact {
  text: string;
  tone: KkRehearsalEditorTone;
}

export interface WayTools {
  title: string;
  number: number | null;
  fact: WayFact;
  stills: readonly RailStill[];
  picked: FormationPicked | null;
  straightLocked: boolean;
  straighten: () => void;
  leave: () => void;
}

export const useWayTools = (): WayTools => {
  const { studio, playback } = useEditor();
  const {
    pictures,
    stills,
    placedScopeIds,
    selection,
    firstNames,
    drawingSpotId,
    commit,
    showWay,
    leave,
  } = useFormation();
  const { current } = pictures;
  const { picture } = current;
  const straightened = new Map<number, readonly TimedKeyframe[]>(
    placedScopeIds.flatMap((spotId) => {
      const keyframes = pathKeyframesOf(playback.paths, spotId);
      const track = straightTrackOf(keyframes, picture, pictures.steps);

      return isStraightWayOf(keyframes, picture) || sameTrack(track, keyframes)
        ? []
        : [[spotId, track] as const];
    }),
  );
  const drawingSpot =
    drawingSpotId === null
      ? null
      : (studio.spots.find((spot) => spot.spotId === drawingSpotId) ?? null);

  return {
    title: wayTitleOf(current.title),
    number: current.number,
    fact:
      drawingSpot === null
        ? { text: WAY_HINT, tone: 'quiet' }
        : {
            text: drawingFactOf(drawingSpot.number, firstNames.get(drawingSpot.spotId) ?? null),
            tone: 'blue',
          },
    stills: stills.flatMap((still) => {
      const { stepId, wayStart } = still.entry.picture;

      return stepId === null || wayStart === null
        ? []
        : [
            {
              ...railStillOf(still, still.current ? 'current' : 'plain', () => {
                showWay(stepId);
              }),
              label: wayStillLabelOf(still.entry.title),
            },
          ];
    }),
    picked: drawingSpot === null ? pickedOf(selection.selected, firstNames, selection.clear) : null,
    straightLocked: straightened.size === 0 || drawingSpot !== null,
    straighten: () => {
      commit(straightened, straightenedTextOf(straightened.size));
    },
    leave,
  };
};
