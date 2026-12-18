import { describe, expect, it } from 'vitest';
import { plotFileNameOf } from './plot-file-name';

describe('plotFileNameOf', () => {
  it.each([
    ["attachment; filename*=UTF-8''Bestellung%2012%20M%C3%BCller.zip", 'Bestellung 12 Müller.zip'],
    ['attachment; filename="plot.zip"', 'plot.zip'],
    ['attachment; filename=plot.zip', 'plot.zip'],
    ['attachment; filename="old.zip"; filename*=UTF-8\'\'new.zip', 'new.zip'],
    ["attachment; filename*=UTF-8''..%2F..%2Fevil.zip", 'evil.zip'],
    ["attachment; filename*=UTF-8''%E0%A4%A.zip", 'fallback.zip'],
    ['attachment', 'fallback.zip'],
    ['attachment; filename=""', 'fallback.zip'],
  ])('reads %s as %s', (header, expected) => {
    expect(plotFileNameOf(header, 'fallback.zip')).toBe(expected);
  });

  it('falls back without a header', () => {
    expect(plotFileNameOf(null, 'fallback.zip')).toBe('fallback.zip');
  });
});
