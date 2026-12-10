import type { KkIconName } from '@furria/ui/KkIcon';
import type { KkStepState } from '@furria/ui/step-state';
import {
  toDayNumberLabel,
  toLocalIsoDay,
  toTimeSpanLabel,
  toWeekdayEyebrow,
} from '@/lib/calendar-days';
import { formatPriceCents, toEventStatusShortLabel } from '@/lib/event-copy';
import { formatIsoDay } from '@/lib/membership-labels';
import type { DetailCheck } from './detail-checks';
import type { BoardCell, StateTally } from './event-board';
import type { TallyView } from './event-board-copy';
import { toCellFactLabel, toTallyView } from './event-board-copy';
import { boardStateOf, daysBetween, stepStatusOf } from './event-plan';
import { toDueLabel, toShortDay } from './event-plan-copy';
import { toClockLabel, toEventWhenLabel } from './events-labels';
import type { EventDetails, EventPaneKey, EventPresalePlace, EventStepKey } from './schemas';

export const CHECK_LABELS: Record<DetailCheck, string> = {
  when: 'Wann',
  doors: 'Einlass',
  venue: 'Ort',
  teaser: 'Kurztext',
  description: 'Beschreibung',
  picture: 'Bild',
  ageHint: 'Altershinweis',
};

export const CHECK_ICONS: Record<DetailCheck, KkIconName> = {
  when: 'calendar',
  doors: 'door',
  venue: 'place',
  teaser: 'teaser',
  description: 'paragraph',
  picture: 'image',
  ageHint: 'info',
};

export const CHECK_LINES: Partial<Record<DetailCheck, number>> = { description: 2 };

const MISSING = 'fehlt';

export const toCheckValue = (event: EventDetails, key: DetailCheck): string => {
  switch (key) {
    case 'when':
      return toEventWhenLabel(event);
    case 'doors':
      return toClockLabel(event.doorsOpenAt) ?? MISSING;
    case 'venue':
      return event.venueName ?? MISSING;
    case 'teaser':
      return event.teaser;
    case 'description':
      return event.description ?? MISSING;
    case 'picture':
      return event.picture === null ? MISSING : 'gesetzt';
    case 'ageHint':
      return event.ageHint ?? 'keiner';
  }
};

export const FIX_LABELS = { edit: 'Ergänzen', picture: 'Bild setzen' } as const;

const PANE_STEPS: Partial<Record<EventPaneKey, EventStepKey>> = {
  details: 'details',
  tickets: 'tickets',
  runningOrder: 'runningOrder',
  hall: 'hall',
};

export const toPaneDueLabel = (
  event: EventDetails,
  pane: EventPaneKey,
  cell: BoardCell,
  todayIsoDay: string,
): string => {
  const step = PANE_STEPS[pane];
  const status = step === undefined ? null : stepStatusOf(event, step);

  if (step === undefined || status === null || event.status === 'cancelled') {
    return toCellFactLabel(cell.fact);
  }

  if (status.state === 'overdue') {
    return `fällig war ${toShortDay(status.dueOn)}`;
  }

  return toDueLabel(
    {
      state: boardStateOf(status.state, step, event.currentStep),
      dueOn: status.dueOn,
      opensOn: status.opensOn,
    },
    daysBetween(todayIsoDay, status.dueOn),
  );
};

export const toPaneEyebrow = (event: Pick<EventDetails, 'title' | 'startsAt'>): string =>
  `${toWeekdayEyebrow(event.startsAt)} ${toDayNumberLabel(event.startsAt)} · ${event.title}`;

export const toOnlineSince = (publishedAt: string): string =>
  formatIsoDay(toLocalIsoDay(publishedAt));

export const toPriceValue = (priceCents: number | null): string =>
  priceCents === null ? MISSING : formatPriceCents(priceCents);

export const toCountValue = (count: number, one: string, many: string): string =>
  `${count} ${count === 1 ? one : many}`;

const ARCHIVED_FLAG = ' (archiviert)';
const PLACE_SEPARATOR = ' · ';

export const toPresalePlacesValue = (places: readonly EventPresalePlace[]): string =>
  places.length === 0
    ? MISSING
    : places
        .map((place) => (place.isArchived ? `${place.name}${ARCHIVED_FLAG}` : place.name))
        .join(PLACE_SEPARATOR);

export const ARCHIVED_PLACES_NOTE = 'Archivierte Orte zeigt die Website nicht.';

export const toStepDue = (event: EventDetails, cell: BoardCell): string | undefined => {
  const step = PANE_STEPS[cell.pane];
  const status = step === undefined ? null : stepStatusOf(event, step);

  if (status === null || cell.column === 'deadline' || event.status === 'cancelled') {
    return undefined;
  }

  switch (status.state) {
    case 'done':
      return undefined;
    case 'overdue':
      return `fällig war ${toShortDay(status.dueOn)}`;
    case 'open':
      return `bis ${toShortDay(status.dueOn)}`;
    case 'waiting':
      return `bis ${toShortDay(status.dueOn)}`;
  }
};

export interface EventFactCopy {
  key: string;
  label: string;
  value: string;
  icon: KkIconName;
  state?: KkStepState;
}

const missingFactState = (event: EventDetails, step: EventStepKey): KkStepState =>
  stepStatusOf(event, step)?.state === 'overdue' ? 'overdue' : 'open';

const toCountdownValue = (days: number): string => {
  if (days === 0) {
    return 'heute';
  }

  return `${Math.abs(days)} ${Math.abs(days) === 1 ? 'Tag' : 'Tage'}`;
};

const toCountdownFact = (event: EventDetails, todayIsoDay: string): EventFactCopy => {
  const days = daysBetween(todayIsoDay, toLocalIsoDay(event.startsAt));

  return {
    key: 'countdown',
    label: days < 0 ? 'Vorbei seit' : 'Noch',
    value: toCountdownValue(days),
    icon: 'calendar',
  };
};

const toDressRehearsalFacts = (event: EventDetails, todayIsoDay: string): EventFactCopy[] => {
  const facts: EventFactCopy[] = [
    {
      key: 'time',
      label: 'Beginn',
      value: toTimeSpanLabel(event.startsAt, event.endsAt),
      icon: 'clock',
    },
    { key: 'venue', label: 'Ort', value: event.venueName ?? MISSING, icon: 'place' },
  ];

  return event.status === 'cancelled' ? facts : [...facts, toCountdownFact(event, todayIsoDay)];
};

const toPublicEventFacts = (event: EventDetails, todayIsoDay: string): EventFactCopy[] => {
  const doors = toClockLabel(event.doorsOpenAt);
  const cancelled = event.status === 'cancelled';
  const detailsGap = missingFactState(event, 'details');
  const facts: EventFactCopy[] = [
    {
      key: 'time',
      label: 'Beginn',
      value: toTimeSpanLabel(event.startsAt, event.endsAt),
      icon: 'clock',
    },
    {
      key: 'doors',
      label: 'Einlass',
      value: doors ?? MISSING,
      icon: 'door',
      state: doors === null ? detailsGap : undefined,
    },
    {
      key: 'venue',
      label: 'Ort',
      value: event.venueName ?? MISSING,
      icon: 'place',
      state: event.venueName === null ? detailsGap : undefined,
    },
    {
      key: 'price',
      label: 'Preis',
      value: toPriceValue(event.priceCents),
      icon: 'fees',
      state: event.priceCents === null ? missingFactState(event, 'tickets') : undefined,
    },
  ];

  return cancelled
    ? facts
    : [
        ...facts,
        {
          key: 'sales',
          label: 'Verkauf',
          value: toEventStatusShortLabel(event),
          icon: 'storefront',
        },
        toCountdownFact(event, todayIsoDay),
      ];
};

export const toEventFacts = (event: EventDetails, todayIsoDay: string): EventFactCopy[] =>
  event.isDressRehearsal
    ? toDressRehearsalFacts(event, todayIsoDay)
    : toPublicEventFacts(event, todayIsoDay);

export interface HeadChip {
  key: string;
  state: KkStepState;
  label: string;
}

export interface EventHeadView {
  eyebrow: string;
  cancelled: boolean;
  chips: HeadChip[];
  tally: TallyView;
}

const CANCELLED_CHIP: HeadChip = { key: 'cancelled', state: 'off', label: 'abgesagt' };
const DRESS_REHEARSAL_CHIP: HeadChip = {
  key: 'dressRehearsal',
  state: 'off',
  label: 'Generalprobe',
};

const toHeadChips = (event: EventDetails): HeadChip[] => [
  ...(event.isDressRehearsal ? [DRESS_REHEARSAL_CHIP] : []),
  ...(event.status === 'cancelled' ? [CANCELLED_CHIP] : []),
];

export const toEventHeadView = (event: EventDetails, tally: StateTally): EventHeadView => ({
  eyebrow: `${toWeekdayEyebrow(event.startsAt)} ${toDayNumberLabel(event.startsAt)}`,
  cancelled: event.status === 'cancelled',
  chips: toHeadChips(event),
  tally: toTallyView(tally),
});
