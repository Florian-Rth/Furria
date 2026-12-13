import { apiFetch } from '@/lib/api/api-fetch';
import { NoContentSchema } from '@/lib/api/schemas';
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

export interface LiveUpcoming {
  liveEveningId: number;
  version: number;
  actIds: readonly number[];
}

export interface LiveMonitorPairing {
  liveEveningId: number;
  code: string;
}

export interface LiveMonitorRemoval {
  liveEveningId: number;
  monitorId: number;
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

export const requestLiveUpcoming = (
  { liveEveningId, version, actIds }: LiveUpcoming,
  accessToken: string,
): Promise<LiveDirectionEvent> =>
  apiFetch(`/api/live-evenings/${liveEveningId}/upcoming`, {
    method: 'PUT',
    body: { version, actIds: [...actIds] },
    schema: LiveDirectionEventSchema,
    accessToken,
  });

export const requestLiveMonitorPairing = (
  { liveEveningId, code }: LiveMonitorPairing,
  accessToken: string,
): Promise<LiveDirectionEvent> =>
  apiFetch(`/api/live-evenings/${liveEveningId}/monitors`, {
    method: 'POST',
    body: { code },
    schema: LiveDirectionEventSchema,
    accessToken,
  });

export const requestLiveMonitorRemoval = (
  { liveEveningId, monitorId }: LiveMonitorRemoval,
  accessToken: string,
): Promise<void> =>
  apiFetch(`/api/live-evenings/${liveEveningId}/monitors/${monitorId}`, {
    method: 'DELETE',
    schema: NoContentSchema,
    accessToken,
  });
