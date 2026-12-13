import { z } from 'zod';
import {
  LiveDirectionEventSummarySchema,
  LiveEveningPhaseSchema,
  LiveEveningSchema,
  LiveLineStateSchema,
} from '@/features/live-direction/schemas';
import { EveningRunningOrderLineSchema } from '@/features/running-order/schemas';

const MomentSchema = z.iso.datetime({ offset: true });

export const MemberLiveLineSchema = EveningRunningOrderLineSchema.extend({
  state: LiveLineStateSchema,
});
export type MemberLiveLine = z.infer<typeof MemberLiveLineSchema>;

export const MemberLiveEveningSchema = z.object({
  calendarEntryId: z.number().int(),
  title: z.string(),
  startsAt: MomentSchema,
  evening: LiveEveningSchema.nullable(),
  lines: z.array(MemberLiveLineSchema),
});
export type MemberLiveEvening = z.infer<typeof MemberLiveEveningSchema>;

export const CurrentLiveActSchema = z.object({
  actId: z.number().int(),
  name: z.string(),
  own: z.boolean(),
});
export type CurrentLiveAct = z.infer<typeof CurrentLiveActSchema>;

export const CurrentLiveEveningSchema = z.object({
  eventId: z.number().int(),
  title: z.string(),
  trial: z.boolean(),
  phase: LiveEveningPhaseSchema,
  onStage: CurrentLiveActSchema.nullable(),
  next: CurrentLiveActSchema.nullable(),
});
export type CurrentLiveEvening = z.infer<typeof CurrentLiveEveningSchema>;

export const CurrentLiveSchema = z.object({
  live: CurrentLiveEveningSchema.nullable(),
  nextToRun: LiveDirectionEventSummarySchema.nullable(),
});
export type CurrentLive = z.infer<typeof CurrentLiveSchema>;
