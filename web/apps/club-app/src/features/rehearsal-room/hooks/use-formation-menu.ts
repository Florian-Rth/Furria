import { useEditor } from '../edit-context';
import { FACING_MIXED, FREE_SPOT, facingTextOf } from '../edit-copy';
import { useFormation } from '../formation-context';

export interface FormationMenuRow {
  value: string;
  open: () => void;
}

export interface FormationMenu {
  open: boolean;
  close: () => void;
  selectAll: (() => void) | null;
  facing: FormationMenuRow | null;
  holder: FormationMenuRow | null;
}

export const useFormationMenu = (): FormationMenu => {
  const { studio } = useEditor();
  const {
    placedIds,
    scopeFacing: facing,
    selection,
    sheet,
    openSheet,
    closeSheet,
  } = useFormation();
  const spot = studio.spots.find((candidate) => candidate.spotId === selection.single) ?? null;

  return {
    open: sheet === 'menu',
    close: closeSheet,
    selectAll:
      placedIds.length === 0 || selection.allSelected
        ? null
        : () => {
            closeSheet();
            selection.selectAll();
          },
    facing:
      placedIds.length === 0
        ? null
        : {
            value: facing.kind === 'mixed' ? FACING_MIXED : facingTextOf(facing.point),
            open: () => {
              openSheet('facing');
            },
          },
    holder:
      spot === null
        ? null
        : {
            value: spot.person?.firstName ?? FREE_SPOT,
            open: () => {
              openSheet('holders');
            },
          },
  };
};
