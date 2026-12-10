import { KkStepList } from '@furria/ui/KkStepList';
import type { FC } from 'react';
import type { BoardCell } from '../event-board';
import {
  DRESS_REHEARSAL_LATER_ITEMS,
  LATER_EYEBROW,
  LATER_ITEMS,
  STEPS_LABEL,
} from '../event-board-copy';
import { EVENT_HELP_SPOTS } from '../event-help-copy';
import type { EventDetails, EventPaneKey } from '../schemas';
import { EventStepRow } from './EventStepRow';

interface EventStepListProps {
  event: EventDetails;
  cells: readonly BoardCell[];
  pane: EventPaneKey | null;
  onChoose: (pane: EventPaneKey) => void;
}

export const EventStepList: FC<EventStepListProps> = ({ event, cells, pane, onChoose }) => {
  const steps = cells.map((cell) => (
    <EventStepRow
      key={cell.column}
      event={event}
      cell={cell}
      selectedPane={pane}
      onChoose={onChoose}
    />
  ));

  const later = event.isDressRehearsal ? DRESS_REHEARSAL_LATER_ITEMS : LATER_ITEMS;

  return (
    <KkStepList label={STEPS_LABEL} landing={EVENT_HELP_SPOTS.steps}>
      {steps}
      <KkStepList.Later eyebrow={LATER_EYEBROW} items={later} />
    </KkStepList>
  );
};
