import { z } from 'zod';

export const PushKeySchema = z.object({ publicKey: z.string().min(1) });
export type PushKey = z.infer<typeof PushKeySchema>;

export const PushDeviceSchema = z.object({
  endpoint: z.url(),
  keys: z.object({ p256dh: z.string().min(1), auth: z.string().min(1) }),
});
export type PushDevice = z.infer<typeof PushDeviceSchema>;

export const PushDeliverySchema = z.object({
  delivered: z.number().int().nonnegative(),
  forgotten: z.number().int().nonnegative(),
  failed: z.number().int().nonnegative(),
});
export type PushDelivery = z.infer<typeof PushDeliverySchema>;

export const TestPushResultSchema = z.object({ delivery: PushDeliverySchema });
export type TestPushResult = z.infer<typeof TestPushResultSchema>;

export const PUSH_OPEN_MESSAGE = 'furria:push-open';

export const AppPathSchema = z
  .string()
  .regex(/^\/(?![/\\])\P{Cc}*$/u)
  .catch('/');

export const PushOpenMessageSchema = z.object({
  type: z.literal(PUSH_OPEN_MESSAGE),
  path: AppPathSchema,
});

export const PushTopicSchema = z.enum([
  'invitations',
  'changes',
  'reminders',
  'announcements',
  'beerTab',
  'beerStock',
  'intakes',
  'appearances',
  'liveEvenings',
  'clothingOrders',
  'clothingDesk',
]);
export type PushTopic = z.infer<typeof PushTopicSchema>;

export const PushTopicSettingSchema = z.object({
  topic: PushTopicSchema,
  isEnabled: z.boolean(),
});
export type PushTopicSetting = z.infer<typeof PushTopicSettingSchema>;

const isKnownSetting = (setting: PushTopicSetting | null): setting is PushTopicSetting =>
  setting !== null;

const PushTopicListSchema = z.array(PushTopicSettingSchema.nullable().catch(null));

export const PushTopicsSchema = z
  .object({ topics: PushTopicListSchema, newerTopics: PushTopicListSchema })
  .transform(({ topics, newerTopics }) => ({
    topics: [...topics, ...newerTopics].filter(isKnownSetting),
  }));
export type PushTopics = z.infer<typeof PushTopicsSchema>;
