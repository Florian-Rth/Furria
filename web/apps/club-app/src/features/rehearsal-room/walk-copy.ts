const WALK_SECONDS = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 1 });

export const countsTextOf = (count: number): string =>
  count === 1 ? '1 Zählzeit' : `${count} Zählzeiten`;

export const secondsTextOf = (seconds: number): string => `${WALK_SECONDS.format(seconds)} s`;
