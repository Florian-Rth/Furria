import type { TimedKeyframe } from '@furria/studio/choreography-motion';
import { pathKeyframesOf } from '@furria/studio/step-pictures';
import { facedTrackOf } from '@furria/studio/step-ways';
import { sameTrack } from '@furria/studio/studio-movement';
import { useEditor } from '../edit-context';
import { facedTextOf, facingLabelOf, scopeTextOf } from '../edit-copy';
import { useFormation } from '../formation-context';
import { COMPASS_POINTS } from '../formation-view';

export interface FacingArrow {
  point: number;
  label: string;
  pressed: boolean;
  choose: () => void;
}

export interface FormationFacing {
  open: boolean;
  scope: string;
  arrows: readonly FacingArrow[];
  freePressed: boolean;
  free: () => void;
  close: () => void;
}

export const useFormationFacing = (): FormationFacing => {
  const { playback } = useEditor();
  const { pictures, placedIds, placedScopeIds, selection, scopeFacing, sheet, closeSheet, commit } =
    useFormation();
  const { picture } = pictures.current;
  const pressedPoint = scopeFacing.kind === 'same' ? scopeFacing.point : undefined;

  const turn = (point: number | null): void => {
    closeSheet();
    const tracks = new Map<number, readonly TimedKeyframe[]>(
      placedScopeIds.flatMap((spotId) => {
        const keyframes = pathKeyframesOf(playback.paths, spotId);
        const track = facedTrackOf(keyframes, picture, pictures.steps, point);

        return sameTrack(track, keyframes) ? [] : [[spotId, track] as const];
      }),
    );
    commit(tracks, facedTextOf(point));
  };

  return {
    open: sheet === 'facing',
    scope: scopeTextOf(selection.selected.length, placedIds.length),
    arrows: COMPASS_POINTS.map((point) => ({
      point,
      label: facingLabelOf(point),
      pressed: pressedPoint === point,
      choose: () => {
        turn(point);
      },
    })),
    freePressed: pressedPoint === null,
    free: () => {
      turn(null);
    },
    close: closeSheet,
  };
};
