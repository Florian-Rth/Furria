import { useState } from 'react';

export const useSteadyValue = <TValue>(
  value: TValue,
  same: (held: TValue, next: TValue) => boolean,
): TValue => {
  const [held, setHeld] = useState(value);

  if (held !== value && !same(held, value)) {
    setHeld(value);
    return value;
  }

  return held;
};

type Field = object | string | number | boolean | bigint | symbol | null | undefined;

const isPlain = (value: Field): value is object => {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const prototype: object | null = Object.getPrototypeOf(value);

  return Array.isArray(value) || prototype === Object.prototype || prototype === null;
};

export const sameShape = (held: object, next: object, depth: number): boolean => {
  if (held === next) {
    return true;
  }
  if (depth === 0 || !isPlain(held) || !isPlain(next)) {
    return false;
  }
  const heldEntries = Object.entries(held);
  const nextValues = new Map(Object.entries(next));

  return (
    heldEntries.length === nextValues.size &&
    heldEntries.every(([key, value]) => {
      const other = nextValues.get(key);

      return (
        Object.is(value, other) ||
        (isPlain(value) && isPlain(other) && sameShape(value, other, depth - 1))
      );
    })
  );
};
