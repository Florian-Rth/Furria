import { apiFetch } from '@/lib/api/api-fetch';
import type { LiveDirectionEvent, LiveDirectionEvents } from './schemas';
import { LiveDirectionEventSchema, LiveDirectionEventsSchema } from './schemas';

export type LiveCommand = 'next' | 'back' | 'end';

export interface LiveStart {
  eventId: number;
  trial: boolean;
}

export interface LiveCommandCall {
  liveEveningId: number;
  command: LiveCommand;
  version: number;
}

export const requestLiveDirectionEvents = (accessToken: string): Promise<LiveDirectionEvents> =>
  apiFetch('/api/live-direction/events', { schema: LiveDirectionEventsSchema, accessToken });

export const requestLiveDirectionEvent = (
  eventId: number,
  accessToken: string,
): Promise<LiveDirectionEvent> =>
  apiFetch(`/api/live-direction/events/${eventId}`, {
    schema: LiveDirectionEventSchema,
    accessToken,
  });

export const requestLiveStart = (
  { eventId, trial }: LiveStart,
  accessToken: string,
): Promise<LiveDirectionEvent> =>
  apiFetch(`/api/live-direction/events/${eventId}/live`, {
    method: 'POST',
    body: { trial },
    schema: LiveDirectionEventSchema,
    accessToken,
  });

export const requestLiveCommand = (
  { liveEveningId, command, version }: LiveCommandCall,
  accessToken: string,
): Promise<LiveDirectionEvent> =>
  apiFetch(`/api/live-evenings/${liveEveningId}/${command}`, {
    method: 'POST',
    body: { version },
    schema: LiveDirectionEventSchema,
    accessToken,
  });
