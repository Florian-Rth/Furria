import { apiFetch } from '@/lib/api/api-fetch';
import type { CurrentLive, MemberLiveEvening } from './schemas';
import { CurrentLiveSchema, MemberLiveEveningSchema } from './schemas';

export const requestMemberLiveEvening = (
  calendarEntryId: number,
  accessToken: string,
): Promise<MemberLiveEvening> =>
  apiFetch(`/api/calendar/entries/${calendarEntryId}/live`, {
    schema: MemberLiveEveningSchema,
    accessToken,
  });

export const requestCurrentLive = (accessToken: string): Promise<CurrentLive> =>
  apiFetch('/api/live-evenings/current', { schema: CurrentLiveSchema, accessToken });
