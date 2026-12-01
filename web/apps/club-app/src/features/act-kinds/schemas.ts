import { z } from 'zod';
import { StrengthSchema } from '@/features/running-order/schemas';

export const ACT_KIND_NAME_MAX_LENGTH = 80;

const NAME_REQUIRED_MESSAGE = 'Gib der Art einen Namen.';
const NAME_TOO_LONG_MESSAGE = `Höchstens ${ACT_KIND_NAME_MAX_LENGTH} Zeichen.`;

export const ActKindSchema = z.object({
  actKindId: z.number().int(),
  name: z.string(),
  groupKindId: z.number().int().nullable(),
  spread: StrengthSchema.nullable(),
  archivedOn: z.iso.date().nullable(),
});
export type ActKind = z.infer<typeof ActKindSchema>;

export const ActKindsResponseSchema = z.object({ actKinds: z.array(ActKindSchema) });
export type ActKindsResponse = z.infer<typeof ActKindsResponseSchema>;

export const CreatedActKindSchema = z.object({ actKindId: z.number().int() });
export type CreatedActKind = z.infer<typeof CreatedActKindSchema>;

export const SPREAD_CHOICES = ['off', 'prefer', 'must'] as const;
export const SpreadChoiceSchema = z.enum(SPREAD_CHOICES);
export type SpreadChoice = z.infer<typeof SpreadChoiceSchema>;

export const ActKindFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, NAME_REQUIRED_MESSAGE)
    .max(ACT_KIND_NAME_MAX_LENGTH, NAME_TOO_LONG_MESSAGE),
  spread: SpreadChoiceSchema,
});
export type ActKindForm = z.infer<typeof ActKindFormSchema>;
