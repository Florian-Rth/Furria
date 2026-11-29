import { createStudioSchemas } from '@furria/studio/studio-schemas';
import { z } from 'zod';
import { AttendanceAnswerSchema } from '@/features/attendance/schemas';
import {
  ActGroupSchema,
  ActKindSchema,
  CatalogueActSchema,
} from '@/features/running-order/schemas';
import { MediaUrlSchema, PictureSchema } from '@/lib/api/schemas';

export const ACTS_FILTERS = [
  'all',
  'dance',
  'speech',
  'music',
  'show',
  'points',
  'archive',
] as const;
export const ActsFilterSchema = z.enum(ACTS_FILTERS);
export type ActsFilter = z.infer<typeof ActsFilterSchema>;

export const NEW_ACT = 'new';

export const ActsSearchSchema = z.object({
  act: z.literal(NEW_ACT).optional().catch(undefined),
  filter: ActsFilterSchema.optional().catch(undefined),
  person: z.coerce.number().int().positive().optional().catch(undefined),
  session: z.coerce.number().int().positive().optional().catch(undefined),
  from: z.coerce.number().int().positive().optional().catch(undefined),
});
export type ActsSearch = z.infer<typeof ActsSearchSchema>;

export const ACT_PAGE_ORIGINS = ['catalogue', 'group', 'start'] as const;
export const ActPageOriginSchema = z.enum(ACT_PAGE_ORIGINS);
export type ActPageOrigin = z.infer<typeof ActPageOriginSchema>;

export const ActScreenSearchSchema = z.object({
  from: ActPageOriginSchema.optional().catch(undefined),
  group: z.coerce.number().int().positive().optional().catch(undefined),
  event: z.coerce.number().int().positive().optional().catch(undefined),
  filter: ActsFilterSchema.optional().catch(undefined),
  person: z.coerce.number().int().positive().optional().catch(undefined),
  session: z.coerce.number().int().positive().optional().catch(undefined),
});
export type ActScreenSearch = z.infer<typeof ActScreenSearchSchema>;

export const ActEditSearchSchema = ActScreenSearchSchema.extend({
  stepId: z.coerce.number().int().positive().optional().catch(undefined),
});
export type ActEditSearch = z.infer<typeof ActEditSearchSchema>;

const { StudioPersonSchema, StudioSchema: StudioWorkSchema } = createStudioSchemas({
  MediaUrlSchema,
  PictureSchema,
});

export const ActStudioSchema = StudioWorkSchema;
export type ActStudio = z.infer<typeof ActStudioSchema>;

export const CoEditorSchema = StudioPersonSchema.extend({
  grantedAt: z.iso.datetime({ offset: true }),
});
export type CoEditor = z.infer<typeof CoEditorSchema>;

export const ActViewerSchema = z.object({
  inCast: z.boolean(),
  canEditSettings: z.boolean(),
  canEditStudio: z.boolean(),
  canGrantCoEditors: z.boolean(),
  practiceStepId: z.int().nullable(),
});
export type ActViewer = z.infer<typeof ActViewerSchema>;

export const ActStudioResponseSchema = z.object({
  act: CatalogueActSchema,
  viewer: ActViewerSchema,
  coEditors: z.array(CoEditorSchema),
  groupLeadIds: z.array(z.int()),
  studio: ActStudioSchema.nullable(),
});
export type ActStudioResponse = z.infer<typeof ActStudioResponseSchema>;

export const MyActEveningSchema = z.object({
  eventId: z.int(),
  title: z.string(),
  startsAt: z.iso.datetime({ offset: true }),
  position: z.int().nullable(),
});
export type MyActEvening = z.infer<typeof MyActEveningSchema>;

export const MyActTrainingSchema = z.object({
  calendarEntryId: z.int(),
  startsAt: z.iso.datetime({ offset: true }),
  viewerAnswer: AttendanceAnswerSchema.nullable(),
});
export type MyActTraining = z.infer<typeof MyActTrainingSchema>;

export const MyActSchema = z.object({
  actId: z.int(),
  name: z.string(),
  kind: ActKindSchema.nullable(),
  sessionYear: z.int(),
  group: ActGroupSchema.nullable(),
  viewerInCast: z.boolean(),
  viewerLeads: z.boolean(),
  playable: z.boolean(),
  cast: z.array(StudioPersonSchema),
  editors: z.array(StudioPersonSchema),
  nextEvening: MyActEveningSchema.nullable(),
  nextTraining: MyActTrainingSchema.nullable(),
});
export type MyAct = z.infer<typeof MyActSchema>;

export const MyActsResponseSchema = z.object({ acts: z.array(MyActSchema) });
export type MyActsResponse = z.infer<typeof MyActsResponseSchema>;
