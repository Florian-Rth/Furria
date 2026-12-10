import { KkStateGrid } from '@furria/ui/KkStateGrid';
import type { FC } from 'react';
import type { BoardCell } from '../event-board';
import { CELL_ICONS, toCellAriaLabel, toCellGridFact } from '../event-board-copy';
import type { EventPaneKey } from '../schemas';

interface EventsGridCellProps {
  eventId: number;
  eventTitle: string;
  cell: BoardCell;
  selectedPane: EventPaneKey | null;
  compact: boolean;
  onSelect: (eventId: number, pane: EventPaneKey) => void;
}

export const EventsGridCell: FC<EventsGridCellProps> = ({
  eventId,
  eventTitle,
  cell,
  selectedPane,
  compact,
  onSelect,
}) => {
  const fact = toCellGridFact(cell.fact);
  const label = toCellAriaLabel(eventTitle, cell);
  const select = (): void => {
    onSelect(eventId, cell.pane);
  };

  return (
    <KkStateGrid.Cell
      icon={CELL_ICONS[cell.column]}
      state={cell.state}
      fact={fact}
      label={label}
      selected={cell.column === selectedPane}
      compact={compact}
      onSelect={select}
    />
  );
};
