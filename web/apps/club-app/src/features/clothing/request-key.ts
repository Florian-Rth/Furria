const HEX_DIGITS = '0123456789abcdef';
const VARIANT_DIGITS = '89ab';
const GUID_PATTERN = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx';

const randomOf = (digits: string): string =>
  digits.charAt(Math.floor(Math.random() * digits.length));

export const newRequestKey = (): string =>
  GUID_PATTERN.replace(/[xy]/g, (slot) => randomOf(slot === 'x' ? HEX_DIGITS : VARIANT_DIGITS));
