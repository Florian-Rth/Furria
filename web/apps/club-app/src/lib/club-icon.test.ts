import { describe, expect, it } from 'vitest';
import { ReceivedClubIconSchema } from './club-icon';

describe('ReceivedClubIconSchema', () => {
  it.each([
    { received: 'pearl', expected: 'pearl' },
    { received: 'iconFromANewerServer', expected: null },
    { received: null, expected: null },
  ])('reads $received as $expected', ({ received, expected }) => {
    expect(ReceivedClubIconSchema.parse(received)).toBe(expected);
  });
});
