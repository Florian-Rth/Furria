import type { KkConfirmFact } from '@furria/ui/KkConfirmDialog';
import { toIsoDayLabel, toLocalIsoDay, toTimeSpanLabel } from '@/lib/calendar-days';
import type { TicketAvailabilityKey } from '@/lib/event-copy';
import { TICKET_AVAILABILITY_LABELS, toPresaleStartLabel } from '@/lib/event-copy';
import type { EveningKind } from './event-form';
import type { EventDetails, EventSummary } from './schemas';

export const EVENT_MANAGE_TITLE = 'Verwalten';

const EDITOR_TITLES: Record<EveningKind, { create: string; edit: string }> = {
  event: { create: 'Veranstaltung anlegen', edit: 'Veranstaltung bearbeiten' },
  dressRehearsal: { create: 'Generalprobe anlegen', edit: 'Generalprobe bearbeiten' },
};

export const toEditorTitle = (kind: EveningKind, isEditing: boolean): string =>
  isEditing ? EDITOR_TITLES[kind].edit : EDITOR_TITLES[kind].create;

export const EVENT_SECTION_TITLES = {
  picture: 'Bild',
} as const;

export const EVENT_NOT_FOUND = {
  title: 'DIESE VERANSTALTUNG GIBT ES NICHT',
  description: 'Die Veranstaltung wurde gelöscht oder hat nie existiert.',
} as const;

const LABEL_SEPARATOR = ' · ';
const NO_VENUE_LABEL = 'Ohne Ort';

export interface EventMoment {
  startsAt: string;
  endsAt: string | null;
}

export const toEventWhenLabel = (event: EventMoment): string =>
  `${toIsoDayLabel(toLocalIsoDay(event.startsAt))}, ${toTimeSpanLabel(event.startsAt, event.endsAt)}`;

export const toEventRowMeta = (
  event: Pick<EventSummary, 'startsAt' | 'endsAt' | 'venueName'>,
): string =>
  [toTimeSpanLabel(event.startsAt, event.endsAt), event.venueName ?? NO_VENUE_LABEL].join(
    LABEL_SEPARATOR,
  );

export const toClockLabel = (clockTime: string | null): string | null =>
  clockTime === null ? null : `${clockTime} Uhr`;

export type AvailabilityState = 'settable' | 'beforePresale' | 'cancelled';

const SETTABLE_STATUSES: ReadonlySet<EventDetails['status']> = new Set([
  'available',
  'fewLeft',
  'soldOut',
]);

export const toAvailabilityState = (event: Pick<EventDetails, 'status'>): AvailabilityState => {
  if (event.status === 'cancelled') {
    return 'cancelled';
  }

  return SETTABLE_STATUSES.has(event.status) ? 'settable' : 'beforePresale';
};

export const toEventFacts = (event: EventDetails): KkConfirmFact[] => {
  const facts: KkConfirmFact[] = [
    { label: event.isDressRehearsal ? 'Generalprobe' : 'Veranstaltung', value: event.title },
    { label: 'Wann', value: toEventWhenLabel(event) },
  ];

  if (event.venueName !== null) {
    facts.push({ label: 'Ort', value: event.venueName });
  }

  return facts;
};

export const toPresaleLine = (presaleStartsAt: string | null): string =>
  presaleStartsAt === null ? 'Noch nicht festgelegt' : `Ab ${toPresaleStartLabel(presaleStartsAt)}`;

export const toEventCreatedMessage = (title: string, isDressRehearsal: boolean): string =>
  isDressRehearsal
    ? `„${title}“ ist angelegt und steht im Kalender.`
    : `„${title}“ ist angelegt und in Vorbereitung.`;

export const toEventPublishedMessage = (title: string): string =>
  `„${title}“ steht jetzt auf der Website.`;

export const toEventSavedMessage = (title: string): string => `„${title}“ ist gespeichert.`;

export const toEventCancelledMessage = (title: string): string =>
  `„${title}“ ist abgesagt. Die Website zeigt die Absage.`;

export const toEventRestoredMessage = (title: string): string => `„${title}“ findet wieder statt.`;

export const toEventDeletedMessage = (title: string): string => `„${title}“ ist gelöscht.`;

export const toTicketAvailabilityMessage = (
  title: string,
  ticketAvailability: TicketAvailabilityKey,
): string => `${title}: ${TICKET_AVAILABILITY_LABELS[ticketAvailability]}.`;

export interface EventCancellationCopy {
  tone: 'neutral' | 'danger';
  lineLabel: string;
  question: string;
  explanation: string;
  consequence: string;
  confirmLabel: string;
}

const toDressRehearsalCancellationCopy = (event: EventDetails): EventCancellationCopy =>
  event.cancelledAt === null
    ? {
        tone: 'danger',
        lineLabel: 'Absagen',
        question: `„${event.title}“ absagen?`,
        explanation: 'Der Abend bleibt im Kalender und zeigt die Absage.',
        consequence: `Der Kalender zeigt „${event.title}“ ab sofort als abgesagt.`,
        confirmLabel: 'Absagen',
      }
    : {
        tone: 'neutral',
        lineLabel: 'Absage zurücknehmen',
        question: `Findet „${event.title}“ doch statt?`,
        explanation: 'Der Kalender zeigt den Abend wieder ohne Absage.',
        consequence: `Die Absage von „${event.title}“ ist danach aufgehoben.`,
        confirmLabel: 'Absage zurücknehmen',
      };

const toPublicEventCancellationCopy = (event: EventDetails): EventCancellationCopy =>
  event.cancelledAt === null
    ? {
        tone: 'danger',
        lineLabel: 'Absagen',
        question: `„${event.title}“ absagen?`,
        explanation: 'Die Seite bleibt online und zeigt die Absage.',
        consequence: `Die Website zeigt „${event.title}“ ab sofort als abgesagt.`,
        confirmLabel: 'Absagen',
      }
    : {
        tone: 'neutral',
        lineLabel: 'Absage zurücknehmen',
        question: `Findet „${event.title}“ doch statt?`,
        explanation: 'Die Website zeigt die Veranstaltung wieder mit ihrer Kartenlage.',
        consequence: `Die Absage von „${event.title}“ ist danach aufgehoben.`,
        confirmLabel: 'Absage zurücknehmen',
      };

export const toEventCancellationCopy = (event: EventDetails): EventCancellationCopy =>
  event.isDressRehearsal
    ? toDressRehearsalCancellationCopy(event)
    : toPublicEventCancellationCopy(event);

export const toDeleteEventLabel = (event: Pick<EventDetails, 'isDressRehearsal'>): string =>
  event.isDressRehearsal ? 'Generalprobe löschen' : 'Veranstaltung löschen';
export const DELETE_EVENT_EXPLANATION = 'Fällt der Abend aus, sage ihn stattdessen ab.';

export const toDeleteEventQuestion = (title: string): string => `„${title}“ löschen?`;

export const toDeleteEventConsequence = (
  event: Pick<EventDetails, 'title' | 'isDressRehearsal'>,
): string =>
  event.isDressRehearsal
    ? `„${event.title}“ verschwindet endgültig aus dem Kalender.`
    : `„${event.title}“ verschwindet endgültig aus der Website und dem Kalender.`;
