import { toGroupKindId } from '@/features/group-kinds/group-kinds-labels';
import { apiFetch } from '@/lib/api/api-fetch';
import { NoContentSchema } from '@/lib/api/schemas';
import type {
  CreatedGroup,
  CreatedGroupKind,
  GroupForm,
  GroupKindForm,
  ManagedGroupsResponse,
} from './schemas';
import { CreatedGroupKindSchema, CreatedGroupSchema, ManagedGroupsResponseSchema } from './schemas';

export const requestManagedGroups = (accessToken: string): Promise<ManagedGroupsResponse> =>
  apiFetch('/api/manage/groups', { schema: ManagedGroupsResponseSchema, accessToken });

export const requestGroupCreation = (form: GroupForm, accessToken: string): Promise<CreatedGroup> =>
  apiFetch('/api/manage/groups', {
    method: 'POST',
    body: {
      name: form.name,
      groupKindId: toGroupKindId(form.groupKindId),
      icon: form.icon,
    },
    schema: CreatedGroupSchema,
    accessToken,
  });

export const requestGroupRestoration = (groupId: number, accessToken: string): Promise<void> =>
  apiFetch(`/api/manage/groups/${groupId}/restore`, {
    method: 'POST',
    body: {},
    schema: NoContentSchema,
    accessToken,
  });

export const requestGroupKindCreation = (
  form: GroupKindForm,
  accessToken: string,
): Promise<CreatedGroupKind> =>
  apiFetch('/api/manage/groups/kinds', {
    method: 'POST',
    body: { name: form.name, tools: form.tools },
    schema: CreatedGroupKindSchema,
    accessToken,
  });

export const requestGroupKindUpdate = (
  groupKindId: number,
  form: GroupKindForm,
  accessToken: string,
): Promise<void> =>
  apiFetch(`/api/manage/groups/kinds/${groupKindId}`, {
    method: 'PUT',
    body: { name: form.name, tools: form.tools },
    schema: NoContentSchema,
    accessToken,
  });

export const requestGroupKindArchival = (groupKindId: number, accessToken: string): Promise<void> =>
  apiFetch(`/api/manage/groups/kinds/${groupKindId}/archive`, {
    method: 'POST',
    body: {},
    schema: NoContentSchema,
    accessToken,
  });

export const requestGroupKindRestoration = (
  groupKindId: number,
  accessToken: string,
): Promise<void> =>
  apiFetch(`/api/manage/groups/kinds/${groupKindId}/restore`, {
    method: 'POST',
    body: {},
    schema: NoContentSchema,
    accessToken,
  });
