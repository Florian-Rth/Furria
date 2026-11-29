export interface SpotCandidate {
  personId: number;
  name: string;
}

const COLLATOR = new Intl.Collator('de-DE');

interface NamedPerson {
  personId: number;
  firstName: string;
  lastName: string;
}

export const byFullName = (left: { name: string }, right: { name: string }): number =>
  COLLATOR.compare(left.name, right.name);

export const spotCandidatesOf = (people: readonly NamedPerson[]): SpotCandidate[] =>
  people
    .map((person) => ({
      personId: person.personId,
      name: `${person.firstName} ${person.lastName}`,
    }))
    .sort(byFullName);

export const toggledHolderOf = (holderIds: readonly number[], personId: number): number[] =>
  holderIds.includes(personId)
    ? holderIds.filter((holderId) => holderId !== personId)
    : [...holderIds, personId];

export const spotOf = (holderIds: readonly number[], personId: number): number | null => {
  const index = holderIds.indexOf(personId);

  return index === -1 ? null : index + 1;
};
