import { pictureFormationOf, pointsOfSpots } from '@furria/studio/step-pictures';
import { useEditor } from '../edit-context';
import { copiedFromOf } from '../edit-copy';
import { useFormation } from '../formation-context';
import type { RailStill } from '../formation-view';
import { railStillOf } from '../formation-view';

export interface FormationCopy {
  open: boolean;
  scope: string;
  sources: readonly RailStill[];
  close: () => void;
}

export const useFormationCopy = (): FormationCopy => {
  const { playback } = useEditor();
  const { sheet, closeSheet, stills, scopeIds, scopeText, place } = useFormation();

  return {
    open: sheet === 'copy',
    scope: scopeText,
    sources: stills
      .filter((still) => !still.current)
      .map((still) =>
        railStillOf(still, still.suggested ? 'suggested' : 'plain', () => {
          closeSheet();
          place(
            pointsOfSpots(pictureFormationOf(playback.paths, still.entry.picture), scopeIds),
            copiedFromOf(still.entry.number),
          );
        }),
      ),
    close: closeSheet,
  };
};
