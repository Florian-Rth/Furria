import { useFormation } from '../formation-context';
import type { FormationPicked } from '../formation-view';
import { pickedOf } from '../formation-view';

export interface SelectionChips {
  adding: boolean;
  addingLocked: boolean;
  allLocked: boolean;
  picked: FormationPicked | null;
  toggleAdding: () => void;
  selectAll: () => void;
}

export const useSelectionChips = (): SelectionChips => {
  const { placedIds, selection, firstNames } = useFormation();

  return {
    adding: selection.adding,
    addingLocked: placedIds.length === 0,
    allLocked: placedIds.length === 0 || selection.allSelected,
    picked: pickedOf(selection.selected, firstNames, selection.clear),
    toggleAdding: selection.toggleAdding,
    selectAll: selection.selectAll,
  };
};
