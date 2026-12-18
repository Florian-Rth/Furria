import type { PinCopyLine } from './pin-content';

type CounterLine = Extract<PinCopyLine, { kind: 'counter' }>;

export const counterTextOf = (line: CounterLine, value: number): string =>
  [line.prefix, String(value), line.suffix].filter((part) => part !== '').join(' ');
