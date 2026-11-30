import { DANCE_END, pictureTitleOf, placedFactOf } from '../edit-copy';
import { useFormation } from '../formation-context';
import type { FormationPicked, RailStill } from '../formation-view';
import { pickedOf, railStillOf } from '../formation-view';

export interface FormationTools {
  title: string;
  number: number | null;
  fact: string;
  picked: FormationPicked | null;
  stills: readonly RailStill[];
  shapesLocked: boolean;
  copyLocked: boolean;
  wayLocked: boolean;
  menuOpen: boolean;
  openShapes: () => void;
  openCopy: () => void;
  openWay: () => void;
  openMenu: () => void;
  leave: () => void;
}

export const useFormationTools = (): FormationTools => {
  const {
    pictures,
    stills,
    spotIds,
    placedIds,
    selection,
    firstNames,
    sheet,
    openSheet,
    openWay,
    show,
    leave,
  } = useFormation();
  const { current } = pictures;

  return {
    title: current.number === null ? DANCE_END : pictureTitleOf(current.title),
    number: current.number,
    fact: placedFactOf(placedIds.length, spotIds.length),
    picked: pickedOf(selection.selected, firstNames, selection.clear),
    stills: stills.map((still) =>
      railStillOf(still, still.current ? 'current' : 'plain', () => {
        show(still.entry.picture.stepId);
      }),
    ),
    shapesLocked: spotIds.length === 0,
    copyLocked: pictures.all.length < 2 || spotIds.length === 0,
    wayLocked: openWay === null,
    menuOpen: sheet === 'menu',
    openShapes: () => {
      openSheet('shapes');
    },
    openCopy: () => {
      openSheet('copy');
    },
    openWay: () => {
      openWay?.();
    },
    openMenu: () => {
      openSheet('menu');
    },
    leave,
  };
};
