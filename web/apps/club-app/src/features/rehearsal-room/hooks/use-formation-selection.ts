import { useState } from 'react';

export interface FormationSelection {
  selected: readonly number[];
  single: number | null;
  tap: (spotId: number | null) => void;
  hold: (spotId: number) => void;
  grab: (spotId: number) => readonly number[];
  pick: (spotId: number) => void;
  selectAll: () => void;
  allSelected: boolean;
  clear: () => void;
}

const NOTHING: readonly number[] = [];

export const useFormationSelection = (placedIds: readonly number[]): FormationSelection => {
  const [picked, setPicked] = useState<readonly number[]>(NOTHING);
  const selected = picked.filter((spotId) => placedIds.includes(spotId));
  const allPicked = placedIds.every((spotId) => selected.includes(spotId));

  return {
    selected,
    single: selected.length === 1 ? (selected[0] ?? null) : null,
    tap: (spotId) => {
      const alone = selected.length === 1 && selected[0] === spotId;
      setPicked(spotId === null || alone ? NOTHING : [spotId]);
    },
    hold: (spotId) => {
      setPicked(
        selected.includes(spotId)
          ? selected.filter((chosen) => chosen !== spotId)
          : [...selected, spotId],
      );
    },
    grab: (spotId) => {
      const grabbed = selected.includes(spotId) ? selected : [spotId];
      setPicked(grabbed);

      return grabbed;
    },
    pick: (spotId) => {
      setPicked([spotId]);
    },
    selectAll: () => {
      setPicked(placedIds);
    },
    allSelected: allPicked,
    clear: () => {
      setPicked(NOTHING);
    },
  };
};
