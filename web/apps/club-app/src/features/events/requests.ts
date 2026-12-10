import type { JsonBody } from '@furria/api-client';
import type { KkCrop } from '@furria/ui/image-crop';
import { apiFetch } from '@/lib/api/api-fetch';
import { NoContentSchema } from '@/lib/api/schemas';
import type { EventPayload } from './event-form';
import type { EventDetails, EventsResponse, TicketAvailability, WrittenEvent } from './schemas';
import {
  EventDetailsSchema,
  EventPictureFromGallerySchema,
  EventsResponseSchema,
  WrittenEventSchema,
} from './schemas';

type EventFactsBody = {
  title: string;
  startsAt: string;
  doorsOpenAt: string | null;
  venueId: number;
  teaser: string;
  description: string | null;
  ageHint: string | null;
  priceCents: number | null;
  presaleStartsAt: string | null;
  presaleVenueIds: number[];
};

const toFactsBody = (payload: EventPayload): EventFactsBody => ({
  title: payload.title,
  startsAt: payload.startsAt,
  doorsOpenAt: payload.doorsOpenAt,
  venueId: payload.venueId,
  teaser: payload.teaser,
  description: payload.description,
  ageHint: payload.ageHint,
  priceCents: payload.priceCents,
  presaleStartsAt: payload.presaleStartsAt,
  presaleVenueIds: payload.presaleVenueIds,
});

const toCreationBody = (payload: EventPayload): JsonBody => ({
  ...toFactsBody(payload),
  isDressRehearsal: payload.isDressRehearsal,
  notify: payload.notify,
});

export const requestEvents = (accessToken: string): Promise<EventsResponse> =>
  apiFetch('/api/events', { schema: EventsResponseSchema, accessToken });

export const requestEvent = (eventId: number, accessToken: string): Promise<EventDetails> =>
  apiFetch(`/api/events/${eventId}`, { schema: EventDetailsSchema, accessToken });

export const requestEventCreation = (
  payload: EventPayload,
  accessToken: string,
): Promise<WrittenEvent> =>
  apiFetch('/api/events', {
    method: 'POST',
    body: toCreationBody(payload),
    schema: WrittenEventSchema,
    accessToken,
  });

export const requestEventUpdate = (
  eventId: number,
  payload: EventPayload,
  accessToken: string,
): Promise<WrittenEvent> =>
  apiFetch(`/api/events/${eventId}`, {
    method: 'PUT',
    body: toFactsBody(payload),
    schema: WrittenEventSchema,
    accessToken,
  });

export const requestTicketAvailability = (
  eventId: number,
  ticketAvailability: TicketAvailability,
  accessToken: string,
): Promise<void> =>
  apiFetch(`/api/events/${eventId}/ticket-availability`, {
    method: 'PUT',
    body: { ticketAvailability },
    schema: NoContentSchema,
    accessToken,
  });

export const requestEventCancelled = (
  eventId: number,
  isCancelled: boolean,
  accessToken: string,
): Promise<void> =>
  apiFetch(`/api/events/${eventId}/cancelled`, {
    method: 'PUT',
    body: { isCancelled },
    schema: NoContentSchema,
    accessToken,
  });

export const requestEventPublished = (eventId: number, accessToken: string): Promise<void> =>
  apiFetch(`/api/events/${eventId}/published`, {
    method: 'PUT',
    schema: NoContentSchema,
    accessToken,
  });

export const requestEventDeletion = (eventId: number, accessToken: string): Promise<void> =>
  apiFetch(`/api/events/${eventId}`, {
    method: 'DELETE',
    schema: NoContentSchema,
    accessToken,
  });

export interface EventGalleryPick {
  eventId: number;
  galleryItemId: number;
  crop: KkCrop;
}

export const requestEventPictureFromGallery = async (
  { eventId, galleryItemId, crop }: EventGalleryPick,
  accessToken: string,
): Promise<void> => {
  await apiFetch(`/api/events/${eventId}/picture/from-gallery`, {
    method: 'POST',
    body: { galleryItemId, left: crop.left, top: crop.top, width: crop.width, height: crop.height },
    schema: EventPictureFromGallerySchema,
    accessToken,
  });
};
