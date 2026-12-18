import { KkPersonRow } from '@furria/ui/KkPersonRow';
import type { FC } from 'react';
import { toInitials } from '@/lib/initials';
import { fullNameOf, owedOf, readyCountOf } from '../clothing-hub-copy';
import type { QueuePerson } from '../hand-out-queue';

const SEPARATOR = ' · ';

interface ClothingQueuePersonHeadProps {
  person: QueuePerson;
}

export const ClothingQueuePersonHead: FC<ClothingQueuePersonHeadProps> = ({ person }) => {
  const name = fullNameOf(person.person);
  const initials =
    person.person === null ? '?' : toInitials(person.person.firstName, person.person.lastName);
  const facts = [
    ...(person.readyCount > 0 ? [readyCountOf(person.readyCount)] : []),
    ...(person.owedCents > 0 ? [owedOf(person.owedCents)] : []),
  ];
  const meta = facts.join(SEPARATOR);

  return <KkPersonRow initials={initials} name={name} meta={meta} />;
};
