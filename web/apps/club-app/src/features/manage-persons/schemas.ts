import { z } from 'zod';
import { PersonAccessSchema } from '@/features/account-access/schemas';
import { AppSearchSchema } from '@/features/session/schemas';
import {
  ContactChangeSchema,
  GroupRefSchema,
  HonoursSchema,
  MembershipStateSchema,
  PersonRefSchema,
  PictureEditingSchema,
  PictureSchema,
  RoleRefSchema,
} from '@/lib/api/schemas';
import { ContactFieldsFormSchema } from '@/lib/contact-fields';
import { requiredDay, requiredSessionYear } from '@/lib/required-fields';

export const FeeReductionBasisSchema = z.enum(['minor', 'school', 'apprenticeship', 'studies']);
export type FeeReductionBasis = z.infer<typeof FeeReductionBasisSchema>;

const PersonContactSchema = z.object({
  email: z.string().nullable(),
  phone: z.string().nullable(),
  street: z.string().nullable(),
  zip: z.string().nullable(),
  city: z.string().nullable(),
  birthDate: z.iso.date().nullable(),
  contactVisibleToMembers: z.boolean(),
});

export const RegisterAccessStateSchema = z.enum([
  'none',
  'invited',
  'active',
  'disabled',
  'notInvitable',
]);
export type RegisterAccessState = z.infer<typeof RegisterAccessStateSchema>;

export const PersonSummarySchema = z
  .object({
    personId: z.number().int(),
    firstName: z.string(),
    lastName: z.string(),
    portrait: PictureSchema.nullable(),
    membershipState: MembershipStateSchema,
    memberSince: z.iso.date().nullable(),
    groups: z.array(GroupRefSchema),
    roles: z.array(RoleRefSchema),
    accessState: RegisterAccessStateSchema,
    feeReduced: z.boolean(),
  })
  .extend(PersonContactSchema.shape);
export type PersonSummary = z.infer<typeof PersonSummarySchema>;

export const PersonsResponseSchema = z.object({ persons: z.array(PersonSummarySchema) });
export type PersonsResponse = z.infer<typeof PersonsResponseSchema>;

export const PersonPauseSchema = z.object({
  pauseId: z.number().int(),
  firstSessionYear: z.number().int(),
  lastSessionYear: z.number().int().nullable(),
});
export type PersonPause = z.infer<typeof PersonPauseSchema>;

export const MembershipAdmissionSchema = z.object({
  admittedAt: z.iso.datetime({ offset: true }),
  admittedBy: PersonRefSchema.nullable(),
  guardianConsentConfirmed: z.boolean(),
});
export type MembershipAdmission = z.infer<typeof MembershipAdmissionSchema>;

export const PersonMembershipSchema = z.object({
  membershipId: z.number().int(),
  startedOn: z.iso.date(),
  endedOn: z.iso.date().nullable(),
  isRunning: z.boolean(),
  isFuture: z.boolean(),
  pauses: z.array(PersonPauseSchema),
  admission: MembershipAdmissionSchema.nullable(),
});
export type PersonMembership = z.infer<typeof PersonMembershipSchema>;

export const PersonFeeReductionSchema = z.object({
  feeReductionId: z.number().int(),
  basis: FeeReductionBasisSchema,
  firstSessionYear: z.number().int(),
  lastSessionYear: z.number().int(),
});
export type PersonFeeReduction = z.infer<typeof PersonFeeReductionSchema>;

export const PersonGroupSchema = GroupRefSchema.extend({
  joinedOn: z.iso.date(),
  leftOn: z.iso.date().nullable(),
});
export type PersonGroup = z.infer<typeof PersonGroupSchema>;

export const PersonRoleSchema = RoleRefSchema.extend({
  sinceOn: z.iso.date(),
  untilOn: z.iso.date().nullable(),
});
export type PersonRole = z.infer<typeof PersonRoleSchema>;

export const PersonGroupAdminTenureSchema = z.object({
  groupId: z.number().int(),
  name: z.string(),
  function: z.string().nullable(),
  sinceOn: z.iso.date(),
  untilOn: z.iso.date().nullable(),
});
export type PersonGroupAdminTenure = z.infer<typeof PersonGroupAdminTenureSchema>;

export const PersonBoardSeatSchema = z.object({
  boardOfficeId: z.number().int(),
  name: z.string(),
  sinceOn: z.iso.date(),
  untilOn: z.iso.date().nullable(),
});
export type PersonBoardSeat = z.infer<typeof PersonBoardSeatSchema>;

export const PersonKeyHoldingSchema = z.object({
  venueId: z.number().int(),
  name: z.string(),
  sinceOn: z.iso.date(),
  untilOn: z.iso.date().nullable(),
});
export type PersonKeyHolding = z.infer<typeof PersonKeyHoldingSchema>;

const ArchivedParentTieKindSchema = z.enum(['group', 'role', 'groupAdmin', 'boardSeat']);

export const PersonArchivedParentTieSchema = z.object({
  kind: ArchivedParentTieKindSchema,
  name: z.string(),
  sinceOn: z.iso.date(),
});
export type PersonArchivedParentTie = z.infer<typeof PersonArchivedParentTieSchema>;

export const PersonClothingLoanSchema = z.object({
  clothingLoanId: z.number().int(),
  articleName: z.string(),
  colourName: z.string(),
  size: z.string(),
  sinceOn: z.iso.date(),
});
export type PersonClothingLoan = z.infer<typeof PersonClothingLoanSchema>;

export const PersonClothingLineSchema = z.object({
  clothingOrderLineId: z.number().int(),
  articleName: z.string(),
  colourName: z.string(),
  size: z.string(),
  isCancelledOnArchive: z.boolean(),
});
export type PersonClothingLine = z.infer<typeof PersonClothingLineSchema>;

export const PersonArchiveSchema = z.object({
  archivedOn: z.iso.date(),
  archivedBy: PersonRefSchema.nullable(),
});
export type PersonArchive = z.infer<typeof PersonArchiveSchema>;

export const PersonDetailsSchema = z
  .object({
    personId: z.number().int(),
    firstName: z.string(),
    lastName: z.string(),
    portrait: PictureEditingSchema.nullable(),
    membershipState: MembershipStateSchema,
    memberSince: z.iso.date().nullable(),
    memberships: z.array(PersonMembershipSchema),
    feeReductions: z.array(PersonFeeReductionSchema),
    groups: z.array(PersonGroupSchema),
    roles: z.array(PersonRoleSchema),
    unendedGroupAdminTenures: z.array(PersonGroupAdminTenureSchema),
    unendedBoardSeats: z.array(PersonBoardSeatSchema),
    unendedKeyHoldings: z.array(PersonKeyHoldingSchema),
    unendedTiesUnderArchivedParents: z.array(PersonArchivedParentTieSchema),
    access: PersonAccessSchema,
    contactChange: ContactChangeSchema.nullable(),
    archive: PersonArchiveSchema.nullable(),
    honours: HonoursSchema,
    clubGroupConsent: z.boolean(),
    openClothingLoans: z.array(PersonClothingLoanSchema).default([]),
    openClothingLines: z.array(PersonClothingLineSchema).default([]),
  })
  .extend(PersonContactSchema.shape);
export type PersonDetails = z.infer<typeof PersonDetailsSchema>;

export const AdoptionCandidateSchema = z.object({
  personId: z.number().int(),
  firstName: z.string(),
  lastName: z.string(),
  hasAccount: z.boolean(),
});
export type AdoptionCandidate = z.infer<typeof AdoptionCandidateSchema>;

export const InvitationRoundPreviewSchema = z.object({
  inviteCount: z.number().int(),
  remindCount: z.number().int(),
  eligibleWithoutEmailCount: z.number().int(),
});
export type InvitationRoundPreview = z.infer<typeof InvitationRoundPreviewSchema>;

export const InvitationRoundSentSchema = z.object({ sentCount: z.number().int() });
export type InvitationRoundSent = z.infer<typeof InvitationRoundSentSchema>;

export const CreatedPersonSchema = z.object({ personId: z.number().int() });
export type CreatedPerson = z.infer<typeof CreatedPersonSchema>;

export const CreatedMembershipSchema = z.object({ membershipId: z.number().int() });
export type CreatedMembership = z.infer<typeof CreatedMembershipSchema>;

export const CreatedPauseSchema = z.object({ pauseId: z.number().int() });
export type CreatedPause = z.infer<typeof CreatedPauseSchema>;

export const CreatedFeeReductionSchema = z.object({ feeReductionId: z.number().int() });
export type CreatedFeeReduction = z.infer<typeof CreatedFeeReductionSchema>;

const FIRST_NAME_MAX = 128;
const LAST_NAME_MAX = 128;

export const PersonFormSchema = z.object({
  firstName: z.string().trim().min(1, 'Der Vorname fehlt.').max(FIRST_NAME_MAX),
  lastName: z.string().trim().min(1, 'Der Nachname fehlt.').max(LAST_NAME_MAX),
  ...ContactFieldsFormSchema.shape,
  birthDate: z.iso.date().nullable(),
  contactVisibleToMembers: z.boolean(),
});
export type PersonForm = z.infer<typeof PersonFormSchema>;

export const MembershipFormSchema = z.object({
  startedOn: requiredDay('Der erste Tag fehlt.'),
  endedOn: z.iso.date().nullable(),
});
export type MembershipForm = z.infer<typeof MembershipFormSchema>;

export const PauseNewSearchSchema = AppSearchSchema.extend({
  membership: z.string().optional().catch(undefined),
});
export type PauseNewSearch = z.infer<typeof PauseNewSearchSchema>;

export const PersonsSearchSchema = AppSearchSchema.extend({
  access: z.string().optional().catch(undefined),
  archived: z.boolean().optional().catch(undefined),
});
export type PersonsSearch = z.infer<typeof PersonsSearchSchema>;

const FIRST_SESSION_MISSING = 'Die erste Session fehlt.';

export const PauseFormSchema = z.object({
  firstSessionYear: requiredSessionYear(FIRST_SESSION_MISSING),
  lastSessionYear: z.number().int().nullable(),
});
export type PauseForm = z.infer<typeof PauseFormSchema>;

export const FeeReductionFormSchema = z.object({
  basis: FeeReductionBasisSchema,
  firstSessionYear: requiredSessionYear(FIRST_SESSION_MISSING),
  lastSessionYear: requiredSessionYear('Die letzte Session fehlt.'),
});
export type FeeReductionForm = z.infer<typeof FeeReductionFormSchema>;
