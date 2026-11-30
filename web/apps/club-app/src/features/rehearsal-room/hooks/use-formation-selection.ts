import { useState } from 'react';

export interface FormationSelection {
  selected: readonly number[];
  single: number | null;
  adding: boolean;
  tap: (spotId: number | null) => void;
  grab: (spotId: number) => readonly number[];
  pick: (spotId: number) => void;
  toggleAdding: () => void;
  selectAll: () => void;
  allSelected: boolean;
  clear: () => void;
}

const NOTHING: readonly number[] = [];

const toggledOf = (selected: readonly number[], spotId: number): readonly number[] =>
  selected.includes(spotId)
    ? selected.filter((chosen) => chosen !== spotId)
    : [...selected, spotId];

const tappedOf = (selected: readonly number[], spotId: number | null): readonly number[] => {
  const alone = selected.length === 1 && selected[0] === spotId;

  return spotId === null || alone ? NOTHING : [spotId];
};

export const useFormationSelection = (placedIds: readonly number[]): FormationSelection => {
  const [picked, setPicked] = useState<readonly number[]>(NOTHING);
  const [adding, setAdding] = useState(false);
  const selected = picked.filter((spotId) => placedIds.includes(spotId));
  const allPicked = placedIds.every((spotId) => selected.includes(spotId));

  return {
    selected,
    single: selected.length === 1 ? (selected[0] ?? null) : null,
    adding,
    tap: (spotId) => {
      if (!adding) {
        setPicked(tappedOf(selected, spotId));
      } else if (spotId !== null) {
        setPicked(toggledOf(selected, spotId));
      }
    },
    grab: (spotId) => {
      if (selected.includes(spotId)) {
        return selected;
      }
      if (!adding) {
        setPicked([spotId]);
      }

      return [spotId];
    },
    pick: (spotId) => {
      setPicked([spotId]);
    },
    toggleAdding: () => {
      setAdding(!adding);
    },
    selectAll: () => {
      setPicked(placedIds);
      setAdding(true);
    },
    allSelected: allPicked,
    clear: () => {
      setPicked(NOTHING);
    },
  };
};
