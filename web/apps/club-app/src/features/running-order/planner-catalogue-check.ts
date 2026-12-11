import type { KkListCheck } from '@furria/ui/KkNumberedList';
import type { CatalogueRowState } from './planner-catalogue';
import { NEW_IN_EVENING, toPlaceNumber } from './planner-copy';

export const catalogueCheckOf = (state: CatalogueRowState): KkListCheck => {
  switch (state.kind) {
    case 'off':
      return { checked: false, note: null };
    case 'placed':
      return { checked: true, note: toPlaceNumber(state.place - 1) };
    case 'new':
      return { checked: true, note: NEW_IN_EVENING };
  }
};
