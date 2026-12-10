import type { KkIconName } from '@furria/ui/KkIcon';
import type { KkStepState } from '@furria/ui/step-state';
import { useEventQuery } from '../api';
import type { BoardCell } from '../event-board';
import { cellOf, paneCellsOf, paneOfEvening } from '../event-board';
import { PANE_ICONS, PANE_TITLES, toCellStateLabel } from '../event-board-copy';
import { toPaneDueLabel, toPaneEyebrow } from '../event-pane-copy';
import type { PaneAction } from '../pane-actions';
import { paneActionOf } from '../pane-actions';
import type { EventDetails, EventPaneKey } from '../schemas';
import type { EventPublishing } from './use-event-publishing';
import { useEventPublishing } from './use-event-publishing';
import { useEventsWorkbench } from './use-events-workbench';
import { usePlanClock } from './use-plan-clock';
import { useRunningOrderStep } from './use-running-order-step';

const PUBLISHING_PANES: ReadonlySet<EventPaneKey> = new Set(['website', 'details']);

export interface EventPaneHead {
  icon: KkIconName;
  title: string;
  context: string;
  state: KkStepState;
  stateLabel: string;
  due: string;
}

export interface EventPaneState {
  event: EventDetails | undefined;
  pane: EventPaneKey;
  head: EventPaneHead | null;
  tabs: BoardCell[];
  action: PaneAction;
  publishing: EventPublishing;
}

export const useEventPane = (eventId: number, chosenPane: EventPaneKey): EventPaneState => {
  const query = useEventQuery(eventId);
  const { today } = usePlanClock();
  const event = query.data;
  const pane = event === undefined ? chosenPane : paneOfEvening(event, chosenPane);
  const publishing = useEventPublishing(PUBLISHING_PANES.has(pane) ? event : undefined);
  const runningOrder = useRunningOrderStep(eventId, pane === 'runningOrder');
  const { plansHall } = useEventsWorkbench();

  if (event === undefined) {
    return { event, pane, head: null, tabs: [], action: { kind: 'none' }, publishing };
  }

  const cell = cellOf(event, pane, today);

  return {
    event,
    pane,
    publishing,
    tabs: paneCellsOf(event, today),
    action: paneActionOf({
      event,
      pane,
      todayIsoDay: today,
      runningOrder: runningOrder.presence,
      plansHall,
    }),
    head: {
      icon: PANE_ICONS[pane],
      title: PANE_TITLES[pane],
      context: toPaneEyebrow(event),
      state: cell.state,
      stateLabel: toCellStateLabel(cell),
      due: toPaneDueLabel(event, pane, cell, today),
    },
  };
};
