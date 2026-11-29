import { useEditor } from '../edit-context';
import { OPENING, pickedTextOf, pictureTitleOf, placedFactOf } from '../edit-copy';
import { useFormation } from '../formation-context';
import type { RailStill } from '../formation-view';
import { firstNamesOf, railStillOf } from '../formation-view';

const NAMED_MOST = 3;

export interface FormationPicked {
  text: string;
  clear: () => void;
}

export interface FormationTools {
  title: string;
  number: number | null;
  fact: string;
  picked: FormationPicked | null;
  stills: readonly RailStill[];
  shapesLocked: boolean;
  copyLocked: boolean;
  selectAllLocked: boolean;
  selectAll: () => void;
  openShapes: () => void;
  openCopy: () => void;
  leave: () => void;
}

export const useFormationTools = (): FormationTools => {
  const { studio } = useEditor();
  const { pictures, stills, spotIds, placedIds, selection, openSheet, show, leave } =
    useFormation();
  const { current } = pictures;
  const { selected } = selection;
  const firstNames = firstNamesOf(studio.spots);
  const names = selected.flatMap((spotId) => {
    const name = firstNames.get(spotId) ?? null;

    return name === null ? [] : [name];
  });
  const named = names.length === selected.length && selected.length <= NAMED_MOST;

  return {
    title: current.number === null ? OPENING : pictureTitleOf(current.title),
    number: current.number,
    fact: placedFactOf(placedIds.length, spotIds.length),
    picked:
      selected.length === 0
        ? null
        : {
            text: named ? names.join(', ') : pickedTextOf(selected.length),
            clear: selection.clear,
          },
    stills: stills.map((still) =>
      railStillOf(still, still.current ? 'current' : 'plain', () => {
        show(still.entry.picture.stepId);
      }),
    ),
    shapesLocked: spotIds.length === 0,
    copyLocked: pictures.all.length < 2 || spotIds.length === 0,
    selectAllLocked: placedIds.length === 0 || selection.allSelected,
    selectAll: selection.selectAll,
    openShapes: () => {
      openSheet('shapes');
    },
    openCopy: () => {
      openSheet('copy');
    },
    leave,
  };
};
