import type { SpotHolders } from '@furria/studio/studio-spots';
import { apiFetch } from '@/lib/api/api-fetch';
import { NoContentSchema } from '@/lib/api/schemas';

export const requestSpotHolders = (
  actId: number,
  holderIds: SpotHolders,
  accessToken: string,
): Promise<void> =>
  apiFetch(`/api/acts/${actId}/spots`, {
    method: 'PUT',
    body: { holderIds: [...holderIds] },
    schema: NoContentSchema,
    accessToken,
  });

export const requestPracticePosition = (
  actId: number,
  stepId: number,
  accessToken: string,
): Promise<void> =>
  apiFetch(`/api/acts/${actId}/practice-position`, {
    method: 'PUT',
    body: { stepId },
    schema: NoContentSchema,
    accessToken,
  });
