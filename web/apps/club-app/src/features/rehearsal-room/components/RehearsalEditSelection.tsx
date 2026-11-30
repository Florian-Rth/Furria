import { KkRehearsalEditor } from '@furria/ui/KkRehearsalEditor';
import { KkSelectionChip } from '@furria/ui/KkSelectionChip';
import type { FC } from 'react';
import {
  NOTHING_PICKED,
  SELECT_ADDING,
  SELECT_ALL,
  SELECTION_CLEAR,
  SELECTION_LABEL,
} from '../edit-copy';
import { useSelectionChips } from '../hooks/use-selection-chips';

export const RehearsalEditSelection: FC = () => {
  const chips = useSelectionChips();
  const picked =
    chips.picked === null ? (
      <KkRehearsalEditor.Fact text={NOTHING_PICKED} />
    ) : (
      <KkSelectionChip
        text={chips.picked.text}
        clearLabel={SELECTION_CLEAR}
        onClear={chips.picked.clear}
      />
    );

  return (
    <KkRehearsalEditor.Chips label={SELECTION_LABEL} end={picked}>
      <KkRehearsalEditor.Chip
        icon="select"
        text={SELECT_ADDING}
        pressed={chips.adding}
        disabled={chips.addingLocked}
        onPress={chips.toggleAdding}
      />
      <KkRehearsalEditor.Chip
        icon="selectAll"
        text={SELECT_ALL}
        disabled={chips.allLocked}
        onPress={chips.selectAll}
      />
    </KkRehearsalEditor.Chips>
  );
};
