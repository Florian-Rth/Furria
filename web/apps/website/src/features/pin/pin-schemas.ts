import { z } from 'zod';

export const EnamelExtrasSchema = z.object({
  role: z.literal('enamel'),
  zone: z.enum(['bristles', 'handle']),
  fill_order: z.number().int().min(1).max(18),
});

export type EnamelExtras = z.infer<typeof EnamelExtrasSchema>;

export const PIN_PART_GROUPS = [
  'bristles',
  'binding',
  'neck_rods',
  'letters',
  'masks',
  'jester_hat',
  'confetti',
  'pole',
  'pole_edges',
  'pole_tip',
  'collar_neck',
  'collar_binding',
] as const;

export const PartExtrasSchema = z.object({
  group: z.enum(PIN_PART_GROUPS),
});

export type PartExtras = z.infer<typeof PartExtrasSchema>;

export type PinPartGroup = PartExtras['group'];
