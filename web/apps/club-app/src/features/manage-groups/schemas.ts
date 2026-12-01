import { z } from 'zod';
import { AppSearchSchema } from '@/features/session/schemas';
import { PortraitPersonRefSchema } from '@/lib/api/schemas';
import { ClubIconSchema, ReceivedClubIconSchema } from '@/lib/club-icon';
import { GroupToneSchema } from '@/lib/group-tone';

export const GROUP_NAME_MAX_LENGTH = 80;
export const GROUP_DESCRIPTION_MAX_LENGTH = 400;
export const GROUP_KIND_NAME_MAX_LENGTH = 80;

const KIND_NAME_REQUIRED_MESSAGE = 'Gib der Gruppenart einen Namen.';
const KIND_NAME_TOO_LONG_MESSAGE = `Höchstens ${GROUP_KIND_NAME_MAX_LENGTH} Zeichen.`;

export const ManagedGroupsSearchSchema = AppSearchSchema.extend({
  work: z.string().optional().catch(undefined),
});
export type ManagedGroupsSearch = z.infer<typeof ManagedGroupsSearchSchema>;

export const ManagedGroupSummarySchema = z.object({
  groupId: z.number().int(),
  name: z.string(),
  description: z.string(),
  isRecruiting: z.boolean(),
  groupKindId: z.number().int().nullable(),
  groupKindName: z.string().nullable(),
  tone: GroupToneSchema.nullable().default(null),
  icon: ReceivedClubIconSchema,
  archivedOn: z.iso.date().nullable(),
  memberCount: z.number().int(),
  admins: z.array(PortraitPersonRefSchema),
});
export type ManagedGroupSummary = z.infer<typeof ManagedGroupSummarySchema>;

export const GroupToolSchema = z.enum(['rehearsalRoom']);
export type GroupTool = z.infer<typeof GroupToolSchema>;

export const GROUP_TOOLS: readonly GroupTool[] = GroupToolSchema.options;

export const ManagedGroupKindSchema = z.object({
  groupKindId: z.number().int(),
  name: z.string(),
  archivedOn: z.iso.date().nullable(),
  groupCount: z.number().int(),
  tools: z.array(GroupToolSchema),
});
export type ManagedGroupKind = z.infer<typeof ManagedGroupKindSchema>;

export const ManagedGroupsResponseSchema = z.object({
  groups: z.array(ManagedGroupSummarySchema),
  kinds: z.array(ManagedGroupKindSchema),
});
export type ManagedGroupsResponse = z.infer<typeof ManagedGroupsResponseSchema>;

export const CreatedGroupSchema = z.object({ groupId: z.number().int() });
export type CreatedGroup = z.infer<typeof CreatedGroupSchema>;

export const CreatedGroupKindSchema = z.object({ groupKindId: z.number().int() });
export type CreatedGroupKind = z.infer<typeof CreatedGroupKindSchema>;

export const GroupKindFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, KIND_NAME_REQUIRED_MESSAGE)
    .max(GROUP_KIND_NAME_MAX_LENGTH, KIND_NAME_TOO_LONG_MESSAGE),
  tools: z.array(GroupToolSchema),
});
export type GroupKindForm = z.infer<typeof GroupKindFormSchema>;

export const GroupFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Die Gruppe braucht einen Namen.')
    .max(GROUP_NAME_MAX_LENGTH, `Höchstens ${GROUP_NAME_MAX_LENGTH} Zeichen.`),
  groupKindId: z.string(),
  icon: ClubIconSchema.nullable(),
});
export type GroupForm = z.infer<typeof GroupFormSchema>;
