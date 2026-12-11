import { apiFetch, apiStream } from '@/lib/api/api-fetch';
import type { LiveLink, LiveMonitorRegistration, LiveStreamLine } from './schemas';
import { LiveLinkSchema, LiveMonitorRegistrationSchema, LiveStreamLineSchema } from './schemas';

const MONITOR_KEY_HEADER = 'X-Live-Monitor-Key';

export interface LiveStreamRequest {
  monitorKey: string | null;
  signal: AbortSignal;
  onLine: (line: LiveStreamLine) => void;
}

export const requestLiveLink = (): Promise<LiveLink> =>
  apiFetch('/api/public/live-link', { schema: LiveLinkSchema });

export const requestLiveMonitorRegistration = (): Promise<LiveMonitorRegistration> =>
  apiFetch('/api/public/live-monitors', {
    method: 'POST',
    schema: LiveMonitorRegistrationSchema,
  });

const monitorHeadersOf = (monitorKey: string | null): Record<string, string> | undefined =>
  monitorKey === null ? undefined : { [MONITOR_KEY_HEADER]: monitorKey };

export const requestLiveStream = ({
  monitorKey,
  signal,
  onLine,
}: LiveStreamRequest): Promise<void> =>
  apiStream('/api/public/live/stream', {
    schema: LiveStreamLineSchema,
    signal,
    onLine,
    headers: monitorHeadersOf(monitorKey),
  });
