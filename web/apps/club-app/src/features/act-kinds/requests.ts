import type { Strength } from '@/features/running-order/schemas';
import { apiFetch } from '@/lib/api/api-fetch';
import { NoContentSchema } from '@/lib/api/schemas';
import type { ActKindForm, ActKindsResponse, CreatedActKind, SpreadChoice } from './schemas';
import { ActKindsResponseSchema, CreatedActKindSchema } from './schemas';

const ACT_KINDS_PATH = '/api/act-kinds';

const spreadOf = (choice: SpreadChoice): Strength | null => (choice === 'off' ? null : choice);

const bodyOf = (form: ActKindForm): { name: string; spread: Strength | null } => ({
  name: form.name,
  spread: spreadOf(form.spread),
});

export const requestActKinds = (accessToken: string): Promise<ActKindsResponse> =>
  apiFetch(ACT_KINDS_PATH, { schema: ActKindsResponseSchema, accessToken });

export const requestActKindCreation = (
  form: ActKindForm,
  accessToken: string,
): Promise<CreatedActKind> =>
  apiFetch(ACT_KINDS_PATH, {
    method: 'POST',
    body: bodyOf(form),
    schema: CreatedActKindSchema,
    accessToken,
  });

export const requestActKindUpdate = (
  actKindId: number,
  form: ActKindForm,
  accessToken: string,
): Promise<void> =>
  apiFetch(`${ACT_KINDS_PATH}/${actKindId}`, {
    method: 'PUT',
    body: bodyOf(form),
    schema: NoContentSchema,
    accessToken,
  });

export const requestActKindArchival = (actKindId: number, accessToken: string): Promise<void> =>
  apiFetch(`${ACT_KINDS_PATH}/${actKindId}/archive`, {
    method: 'POST',
    body: {},
    schema: NoContentSchema,
    accessToken,
  });

export const requestActKindRestoration = (actKindId: number, accessToken: string): Promise<void> =>
  apiFetch(`${ACT_KINDS_PATH}/${actKindId}/restore`, {
    method: 'POST',
    body: {},
    schema: NoContentSchema,
    accessToken,
  });
