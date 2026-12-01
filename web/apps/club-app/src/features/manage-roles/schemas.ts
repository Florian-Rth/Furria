import { z } from 'zod';
import { HonoursSchema, PersonRefSchema } from '@/lib/api/schemas';
import { ClubIconSchema, ReceivedClubIconSchema } from '@/lib/club-icon';
import { GroupToneSchema } from '@/lib/group-tone';
import { requiredDay, requiredPerson } from '@/lib/required-fields';

const NAME_REQUIRED_MESSAGE = 'Gib der Rolle einen Namen.';
const NAME_TOO_LONG_MESSAGE = 'Der Name darf höchstens 80 Zeichen haben.';
const DESCRIPTION_TOO_LONG_MESSAGE = 'Die Beschreibung darf höchstens 400 Zeichen haben.';
const COIN_ICON_MISSING_MESSAGE = 'Wähle ein Symbol für das Abzeichen.';
const COIN_TONE_MISSING_MESSAGE = 'Wähle eine Farbe für das Abzeichen.';

export const ROLE_NAME_MAX_LENGTH = 80;
export const ROLE_DESCRIPTION_MAX_LENGTH = 400;

export const RoleCoinSchema = z.object({
  icon: ClubIconSchema,
  tone: GroupToneSchema,
});
export type RoleCoin = z.infer<typeof RoleCoinSchema>;

const ReceivedCoinSchema = z.object({
  icon: ReceivedClubIconSchema,
  tone: GroupToneSchema,
});

const toKnownCoin = (coin: z.infer<typeof ReceivedCoinSchema> | null): RoleCoin | null =>
  coin === null || coin.icon === null ? null : { icon: coin.icon, tone: coin.tone };

const ReceivedRoleCoinSchema = ReceivedCoinSchema.nullable().transform(toKnownCoin);

export const ImpliedByOfficeSchema = z.object({
  boardOfficeId: z.number().int(),
  name: z.string(),
  seatedCount: z.number().int(),
});
export type ImpliedByOffice = z.infer<typeof ImpliedByOfficeSchema>;

export const RolesViewSchema = z.enum(['roles', 'rights']);
export type RolesView = z.infer<typeof RolesViewSchema>;

export const RolesSearchSchema = z.object({
  role: z.coerce.number().int().positive().optional().catch(undefined),
  lens: RolesViewSchema.optional().catch(undefined),
});
export type RolesSearch = z.infer<typeof RolesSearchSchema>;

export const RolePaneTabSchema = z.enum(['rights', 'holders', 'settings']);
export type RolePaneTab = z.infer<typeof RolePaneTabSchema>;

export const RoleEditSearchSchema = z.object({
  from: z.enum(['role']).optional().catch(undefined),
});
export type RoleEditSearch = z.infer<typeof RoleEditSearchSchema>;

export const RoleSummarySchema = z.object({
  roleId: z.number().int(),
  name: z.string(),
  description: z.string(),
  coin: ReceivedRoleCoinSchema,
  archivedOn: z.iso.date().nullable(),
  permissionKeys: z.array(z.string()),
  holders: z.array(PersonRefSchema),
  impliedBy: z.array(ImpliedByOfficeSchema),
});
export type RoleSummary = z.infer<typeof RoleSummarySchema>;

export const RolesResponseSchema = z.object({
  roles: z.array(RoleSummarySchema),
  permissionKeys: z.array(z.string()),
});
export type RolesResponse = z.infer<typeof RolesResponseSchema>;

export const RoleHolderSchema = PersonRefSchema.extend({
  roleHoldingId: z.number().int(),
  sinceOn: z.iso.date(),
  untilOn: z.iso.date().nullable(),
  since: z.iso.date(),
  isAffiliated: z.boolean(),
  honours: HonoursSchema,
});
export type RoleHolder = z.infer<typeof RoleHolderSchema>;

export const RoleDetailsSchema = z.object({
  roleId: z.number().int(),
  name: z.string(),
  description: z.string(),
  coin: ReceivedRoleCoinSchema,
  archivedOn: z.iso.date().nullable(),
  permissionKeys: z.array(z.string()),
  holders: z.array(RoleHolderSchema),
  pastHolders: z.array(RoleHolderSchema),
  impliedBy: z.array(ImpliedByOfficeSchema),
});
export type RoleDetails = z.infer<typeof RoleDetailsSchema>;

export const CreatedRoleSchema = z.object({ roleId: z.number().int() });
export type CreatedRole = z.infer<typeof CreatedRoleSchema>;

export const CreatedRoleHoldingSchema = z.object({ roleHoldingId: z.number().int() });
export type CreatedRoleHolding = z.infer<typeof CreatedRoleHoldingSchema>;

export const RoleFormSchema = z
  .object({
    name: z.string().trim().min(1, NAME_REQUIRED_MESSAGE).max(80, NAME_TOO_LONG_MESSAGE),
    description: z.string().trim().max(400, DESCRIPTION_TOO_LONG_MESSAGE),
    showsCoin: z.boolean(),
    coinIcon: ClubIconSchema.nullable(),
    coinTone: GroupToneSchema.nullable(),
  })
  .refine((form) => !form.showsCoin || form.coinIcon !== null, {
    message: COIN_ICON_MISSING_MESSAGE,
    path: ['coinIcon'],
  })
  .refine((form) => !form.showsCoin || form.coinTone !== null, {
    message: COIN_TONE_MISSING_MESSAGE,
    path: ['coinTone'],
  });
export type RoleForm = z.infer<typeof RoleFormSchema>;

export const AddRoleHoldingFormSchema = z.object({
  personId: z.number().int().positive(),
  sinceOn: z.iso.date(),
});
export type AddRoleHoldingForm = z.infer<typeof AddRoleHoldingFormSchema>;

export const EndRoleHoldingFormSchema = z.object({
  roleHoldingId: z.number().int().positive(),
  endedOn: z.iso.date(),
});
export type EndRoleHoldingForm = z.infer<typeof EndRoleHoldingFormSchema>;

export const CorrectRoleHoldingFormSchema = z.object({
  roleHoldingId: z.number().int().positive(),
  sinceOn: z.iso.date(),
  untilOn: z.iso.date().nullable(),
});
export type CorrectRoleHoldingForm = z.infer<typeof CorrectRoleHoldingFormSchema>;

export const RoleHoldingAddFormSchema = z.object({
  person: requiredPerson('Wähle die Person, die die Rolle innehat.'),
  sinceOn: requiredDay('Der erste Tag fehlt.'),
});

export const RoleHoldingEndFormSchema = z.object({
  endedOn: requiredDay('Der letzte Tag fehlt.'),
});

export const RoleHoldingCorrectFormSchema = z
  .object({
    sinceOn: requiredDay('Der erste Tag fehlt.'),
    untilOn: z.iso.date().nullable(),
  })
  .refine((form) => form.untilOn === null || form.untilOn >= form.sinceOn, {
    message: 'Der letzte Tag liegt vor dem ersten.',
    path: ['untilOn'],
  });
