import type { GroupDetailMember } from '@/features/group-detail/schemas';

export interface SpotCandidate {
  personId: number;
  name: string;
}

const COLLATOR = new Intl.Collator('de-DE');

export const spotCandidatesOf = (members: readonly GroupDetailMember[]): SpotCandidate[] =>
  members
    .map((member) => ({
      personId: member.personId,
      name: `${member.firstName} ${member.lastName}`,
    }))
    .sort((left, right) => COLLATOR.compare(left.name, right.name));

export const toggledHolderOf = (holderIds: readonly number[], personId: number): number[] =>
  holderIds.includes(personId)
    ? holderIds.filter((holderId) => holderId !== personId)
    : [...holderIds, personId];

export const spotOf = (holderIds: readonly number[], personId: number): number | null => {
  const index = holderIds.indexOf(personId);

  return index === -1 ? null : index + 1;
};
