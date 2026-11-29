import type { StudioSpot } from '@furria/studio/studio-schemas';

export type SpotPerson = NonNullable<StudioSpot['person']>;

export const spotPersonOf = (person: SpotPerson): SpotPerson => ({
  personId: person.personId,
  firstName: person.firstName,
  lastName: person.lastName,
  portrait: person.portrait,
});

export const byNameOf = (left: SpotPerson, right: SpotPerson): number =>
  left.firstName.localeCompare(right.firstName) || left.lastName.localeCompare(right.lastName);

export type SpotHolders = readonly (number | null)[];

export type HolderSeat = { kind: 'spot'; index: number } | { kind: 'none'; personId: number };

export const spotHoldersOf = (spots: readonly StudioSpot[]): (number | null)[] =>
  [...spots]
    .sort((left, right) => left.number - right.number)
    .map((spot) => spot.person?.personId ?? null);

const seatHolderOf = (holders: SpotHolders, seat: HolderSeat): number | null =>
  seat.kind === 'spot' ? (holders[seat.index] ?? null) : seat.personId;

export const swappedHoldersOf = (
  holders: SpotHolders,
  first: HolderSeat,
  second: HolderSeat,
): (number | null)[] | null => {
  const firstHolder = seatHolderOf(holders, first);
  const secondHolder = seatHolderOf(holders, second);

  if ((first.kind === 'none' && second.kind === 'none') || firstHolder === secondHolder) {
    return null;
  }

  return holders.map((holder, index) => {
    if (first.kind === 'spot' && first.index === index) {
      return secondHolder;
    }

    return second.kind === 'spot' && second.index === index ? firstHolder : holder;
  });
};
