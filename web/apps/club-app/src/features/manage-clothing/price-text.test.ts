import { describe, expect, it } from 'vitest';
import { centsOfEuroText, euroTextOf } from './price-text';

describe('centsOfEuroText', () => {
  it.each([
    ['49', 4900],
    ['49,5', 4950],
    ['49.95', 4995],
    ['0', 0],
    [' 12,30 € ', 1230],
    ['1000', 100000],
  ])('reads %j as %i cents', (text, cents) => {
    expect(centsOfEuroText(text)).toBe(cents);
  });

  it.each(['', 'abc', '12,345', '-3', '10000'])('refuses %j', (text) => {
    expect(centsOfEuroText(text)).toBeNull();
  });
});

describe('euroTextOf', () => {
  it.each([
    [4995, '49,95'],
    [0, '0,00'],
    [305, '3,05'],
  ])('writes %i cents as %j', (cents, text) => {
    expect(euroTextOf(cents)).toBe(text);
  });
});
