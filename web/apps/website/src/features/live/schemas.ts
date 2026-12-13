import { z } from 'zod';
import { WallClockSchema } from '@/lib/api/wall-clock';

const MomentSchema = z.iso.datetime({ offset: true });

export const LIVE_LINK_TARGETS = ['evening', 'eventPage', 'eventsList'] as const;
export const LiveLinkSchema = z.object({
  target: z.enum(LIVE_LINK_TARGETS),
  eventPath: z.string().nullable(),
});
export type LiveLink = z.infer<typeof LiveLinkSchema>;

export const LIVE_PHASES = ['beforeFirst', 'onStage', 'finished', 'endedEarly'] as const;
export const LivePhaseSchema = z.enum(LIVE_PHASES);
export type LivePhase = z.infer<typeof LivePhaseSchema>;

export const LIVE_LINE_STATES = ['done', 'onStage', 'next', 'coming'] as const;
export const LiveLineStateSchema = z.enum(LIVE_LINE_STATES);
export type LiveLineState = z.infer<typeof LiveLineStateSchema>;

export const PublicLiveLineSchema = z.object({
  actId: z.number().int(),
  name: z.string(),
  groupName: z.string().nullable(),
  state: LiveLineStateSchema,
});
export type PublicLiveLine = z.infer<typeof PublicLiveLineSchema>;

export const PublicLiveEveningSchema = z.object({
  eventId: z.number().int(),
  title: z.string(),
  startsAt: WallClockSchema,
  eventPath: z.string(),
  trial: z.boolean(),
  phase: LivePhaseSchema.nullable(),
  version: z.number().int().nullable(),
  lines: z.array(PublicLiveLineSchema),
});
export type PublicLiveEvening = z.infer<typeof PublicLiveEveningSchema>;

export const LiveMonitorPairingSchema = z.object({
  code: z.string(),
  expiresAt: MomentSchema,
});
export type LiveMonitorPairing = z.infer<typeof LiveMonitorPairingSchema>;

export const LIVE_STREAM_KINDS = ['ready', 'evening', 'ping', 'pairing', 'unpaired'] as const;
export const LiveStreamLineSchema = z.object({
  kind: z.enum(LIVE_STREAM_KINDS),
  evening: PublicLiveEveningSchema.nullable(),
  pairing: LiveMonitorPairingSchema.nullable(),
});
export type LiveStreamLine = z.infer<typeof LiveStreamLineSchema>;

export const LiveMonitorRegistrationSchema = z.object({
  code: z.string(),
  key: z.string(),
  codeExpiresAt: MomentSchema,
});
export type LiveMonitorRegistration = z.infer<typeof LiveMonitorRegistrationSchema>;
