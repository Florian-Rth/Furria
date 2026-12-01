import type { HolderSeat } from '@furria/studio/studio-spots';
import type { ActStudio } from '@/features/acts/schemas';
import { byFullName } from '@/features/group-hub/dance-spots';
import { toSpotLabel } from '@/features/group-hub/hub-dances-copy';
import type { CastPerson } from '@/features/running-order/schemas';
import { OPEN_SPOT } from './settings-copy';

export type SeatEditing = 'lead' | 'coEditor' | 'none';

export interface SeatPerson {
  personId: number;
  name: string;
  shortName: string;
  editing: SeatEditing;
}

export interface SeatView {
  key: string;
  seat: HolderSeat;
  number: number | null;
  name: string;
  shortName: string;
  person: SeatPerson | null;
}

export interface SeatsView {
  seated: SeatView[];
  unseated: SeatView[];
}

interface NamedPerson {
  personId: number;
  firstName: string;
  lastName: string;
}

export interface SeatEditors {
  leadIds: ReadonlySet<number>;
  coEditorIds: ReadonlySet<number>;
}

const editingOf = (personId: number, editors: SeatEditors): SeatEditing => {
  if (editors.leadIds.has(personId)) {
    return 'lead';
  }

  return editors.coEditorIds.has(personId) ? 'coEditor' : 'none';
};

export const seatsViewOf = (
  studio: ActStudio,
  cast: readonly CastPerson[],
  editors: SeatEditors,
): SeatsView => {
  const personOf = ({ personId, firstName, lastName }: NamedPerson): SeatPerson => ({
    personId,
    name: `${firstName} ${lastName}`,
    shortName: firstName,
    editing: editingOf(personId, editors),
  });
  const spots = [...studio.spots].sort((left, right) => left.number - right.number);
  const holderIds = new Set(
    spots.flatMap((spot) => (spot.person === null ? [] : [spot.person.personId])),
  );
  const seated = spots.map((spot, index): SeatView => {
    const person = spot.person === null ? null : personOf(spot.person);

    return {
      key: `spot-${spot.spotId}`,
      seat: { kind: 'spot', index },
      number: spot.number,
      name: person?.name ?? OPEN_SPOT,
      shortName: person?.shortName ?? toSpotLabel(spot.number),
      person,
    };
  });
  const unseated = cast
    .filter((member) => !holderIds.has(member.personId))
    .map(personOf)
    .sort(byFullName)
    .map(
      (person): SeatView => ({
        key: `person-${person.personId}`,
        seat: { kind: 'none', personId: person.personId },
        number: null,
        name: person.name,
        shortName: person.shortName,
        person,
      }),
    );

  return { seated, unseated };
};

export const sameSeat = (left: HolderSeat, right: HolderSeat): boolean =>
  left.kind === 'spot'
    ? right.kind === 'spot' && right.index === left.index
    : right.kind === 'none' && right.personId === left.personId;
