const CENTS_PER_EURO = 100;
const PRICE_PATTERN = /^(\d{1,4})(?:[,.](\d{1,2}))?$/;

export const centsOfEuroText = (text: string): number | null => {
  const match = PRICE_PATTERN.exec(text.replace('€', '').trim());

  if (match === null) {
    return null;
  }

  return Number(match[1]) * CENTS_PER_EURO + Number((match[2] ?? '0').padEnd(2, '0'));
};

export const euroTextOf = (cents: number): string =>
  `${Math.floor(cents / CENTS_PER_EURO)},${String(cents % CENTS_PER_EURO).padStart(2, '0')}`;
