import { useState } from 'react';
import type { QueuePerson } from '../hand-out-queue';
import { handOutQueueOf } from '../hand-out-queue';
import type { ClothingOrderFilter, ManagedClothingOrder } from '../schemas';

interface HeldOrder {
  filter: ClothingOrderFilter;
  keys: readonly string[];
}

export const useQueueOrder = (
  filter: ClothingOrderFilter,
  orders: readonly ManagedClothingOrder[],
): readonly QueuePerson[] => {
  const [held, setHeld] = useState<HeldOrder>({ filter, keys: [] });
  const heldKeys = held.filter === filter ? held.keys : [];
  const persons = handOutQueueOf(orders, heldKeys);
  const added = persons.map((person) => person.key).filter((key) => !heldKeys.includes(key));

  if (held.filter !== filter || added.length > 0) {
    setHeld({ filter, keys: [...heldKeys, ...added] });
  }

  return persons;
};
