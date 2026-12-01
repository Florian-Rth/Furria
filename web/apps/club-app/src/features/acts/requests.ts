import type { AudioPeaks } from '@furria/studio/studio-schemas';
import { AudioPeaksSchema } from '@furria/studio/studio-schemas';
import { apiFetch } from '@/lib/api/api-fetch';
import { NoContentSchema } from '@/lib/api/schemas';
import type { ActStudioResponse, MyActsResponse } from './schemas';
import { ActStudioResponseSchema, MyActsResponseSchema } from './schemas';

const coEditorPathOf = (actId: number, personId: number): string =>
  `/api/acts/${actId}/co-editors/${personId}`;

export const requestActStudio = (actId: number, accessToken: string): Promise<ActStudioResponse> =>
  apiFetch(`/api/acts/${actId}/studio`, { schema: ActStudioResponseSchema, accessToken });

export const requestMyActs = (accessToken: string): Promise<MyActsResponse> =>
  apiFetch('/api/acts/mine', { schema: MyActsResponseSchema, accessToken });

export const requestCoEditorGrant = (
  actId: number,
  personId: number,
  accessToken: string,
): Promise<void> =>
  apiFetch(coEditorPathOf(actId, personId), {
    method: 'PUT',
    schema: NoContentSchema,
    accessToken,
  });

export const requestCoEditorRevoke = (
  actId: number,
  personId: number,
  accessToken: string,
): Promise<void> =>
  apiFetch(coEditorPathOf(actId, personId), {
    method: 'DELETE',
    schema: NoContentSchema,
    accessToken,
  });

export const requestAudioPeaks = async (url: string): Promise<AudioPeaks> => {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`The waveform answered ${response.status}.`);
  }

  return AudioPeaksSchema.parse(await response.json());
};
