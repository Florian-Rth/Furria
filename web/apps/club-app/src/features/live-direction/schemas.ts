import { z } from 'zod';
import {
  ActGroupSchema,
  ActKindRefSchema,
  CastPersonSchema,
  EveningActWishSchema,
  FindingKindSchema,
  RuleSchema,
  SeveritySchema,
  SpreadKindSchema,
} from '@/features/running-order/schemas';

export const LIVE_DIRECTION_EVENT_STATES = [
  'live',
  'trialLive',
  'canGoLive',
  'trialOnly',
  'noOrder',
  'cancelled',
] as const;
export const LiveDirectionEventStateSchema = z.enum(LIVE_DIRECTION_EVENT_STATES);
export type LiveDirectionEventState = z.infer<typeof LiveDirectionEventStateSchema>;

export const LIVE_EVENING_PHASES = ['beforeFirst', 'onStage', 'finished', 'endedEarly'] as const;
export const LiveEveningPhaseSchema = z.enum(LIVE_EVENING_PHASES);
export type LiveEveningPhase = z.infer<typeof LiveEveningPhaseSchema>;

export const LIVE_LINE_STATES = ['done', 'onStage', 'next', 'coming'] as const;
export const LiveLineStateSchema = z.enum(LIVE_LINE_STATES);
export type LiveLineState = z.infer<typeof LiveLineStateSchema>;

export const LIVE_PUSH_KINDS = ['call', 'orderChanged'] as const;
export const LivePushKindSchema = z.enum(LIVE_PUSH_KINDS);
export type LivePushKind = z.infer<typeof LivePushKindSchema>;

const MomentSchema = z.iso.datetime({ offset: true });

export const LiveDirectionEventSummarySchema = z.object({
  eventId: z.number().int(),
  title: z.string(),
  startsAt: MomentSchema,
  state: LiveDirectionEventStateSchema,
});
export type LiveDirectionEventSummary = z.infer<typeof LiveDirectionEventSummarySchema>;

export const LiveDirectionEventsSchema = z.object({
  events: z.array(LiveDirectionEventSummarySchema),
});
export type LiveDirectionEvents = z.infer<typeof LiveDirectionEventsSchema>;

export const LiveEveningSchema = z.object({
  liveEveningId: z.number().int(),
  trial: z.boolean(),
  phase: LiveEveningPhaseSchema,
  version: z.number().int(),
  startedAt: MomentSchema,
  endedAt: MomentSchema.nullable(),
});
export type LiveEvening = z.infer<typeof LiveEveningSchema>;

export const LiveDirectionLineSchema = z.object({
  actId: z.number().int(),
  name: z.string(),
  actKind: ActKindRefSchema.nullable(),
  group: ActGroupSchema.nullable(),
  cast: z.array(CastPersonSchema),
  state: LiveLineStateSchema,
});
export type LiveDirectionLine = z.infer<typeof LiveDirectionLineSchema>;

export const AddableActSchema = z.object({
  actId: z.number().int(),
  name: z.string(),
  actKind: ActKindRefSchema.nullable(),
  group: ActGroupSchema.nullable(),
  cast: z.array(CastPersonSchema),
});
export type AddableAct = z.infer<typeof AddableActSchema>;

export const LiveDirectionFindingSchema = z.object({
  kind: FindingKindSchema,
  severity: SeveritySchema,
  actIds: z.array(z.number().int()),
  personIds: z.array(z.number().int()),
  ruleId: z.number().int().nullable(),
  actWishId: z.number().int().nullable(),
  actKindId: z.number().int().nullable(),
});
export type LiveDirectionFinding = z.infer<typeof LiveDirectionFindingSchema>;

export const LiveDirectionReviewSchema = z.object({
  rules: z.array(RuleSchema),
  actWishes: z.array(EveningActWishSchema),
  spreadKinds: z.array(SpreadKindSchema),
  findings: z.array(LiveDirectionFindingSchema),
});
export type LiveDirectionReview = z.infer<typeof LiveDirectionReviewSchema>;

export const LiveWaitingPushSchema = z.object({
  kind: LivePushKindSchema,
  actId: z.number().int(),
  dueAt: MomentSchema,
});
export type LiveWaitingPush = z.infer<typeof LiveWaitingPushSchema>;

export const LiveMonitorSchema = z.object({
  monitorId: z.number().int(),
  pairedAt: MomentSchema,
});
export type LiveMonitor = z.infer<typeof LiveMonitorSchema>;

export const LiveDirectionEventSchema = z.object({
  eventId: z.number().int(),
  title: z.string(),
  startsAt: MomentSchema,
  state: LiveDirectionEventStateSchema,
  evening: LiveEveningSchema.nullable(),
  lines: z.array(LiveDirectionLineSchema),
  addableActs: z.array(AddableActSchema),
  review: LiveDirectionReviewSchema,
  waitingPushes: z.array(LiveWaitingPushSchema),
  monitors: z.array(LiveMonitorSchema),
});
export type LiveDirectionEvent = z.infer<typeof LiveDirectionEventSchema>;
