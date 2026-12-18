import { describe, expect, it } from 'vitest';
import { logoBoxOf, pixelAspectOf, svgAspectOf } from './logo-box';

describe('svgAspectOf', () => {
  it.each([
    { name: 'a wide viewBox', markup: '<svg viewBox="0 0 400 100"><g/></svg>', aspect: 4 },
    { name: 'commas and offsets', markup: "<svg viewBox='-10,-10, 50,100'/>", aspect: 0.5 },
    {
      name: 'only the root viewBox counts',
      markup: '<svg width="9" viewBox="0 0 200 100"><svg viewBox="0 0 1 9"/></svg>',
      aspect: 2,
    },
    { name: 'no viewBox', markup: '<svg width="100" height="50"/>', aspect: null },
    { name: 'a zero height', markup: '<svg viewBox="0 0 100 0"/>', aspect: null },
    { name: 'a broken viewBox', markup: '<svg viewBox="0 0 wide 10"/>', aspect: null },
  ])('$name', ({ markup, aspect }) => {
    expect(svgAspectOf(markup)).toBe(aspect);
  });
});

describe('pixelAspectOf', () => {
  it.each([
    { width: 1200, height: 300, aspect: 4 },
    { width: 0, height: 300, aspect: null },
  ])('$width × $height', ({ width, height, aspect }) => {
    expect(pixelAspectOf(width, height)).toBe(aspect);
  });
});

describe('logoBoxOf', () => {
  it.each([
    {
      name: 'a wide logo spans the width and is priced by its real height',
      aspect: 4,
      area: { widthMm: 100, heightMm: 100 },
      box: { widthMm: 100, heightMm: 25, xMm: 0, yMm: 37.5 },
    },
    {
      name: 'a tall logo spans the height',
      aspect: 0.5,
      area: { widthMm: 100, heightMm: 100 },
      box: { widthMm: 50, heightMm: 100, xMm: 25, yMm: 0 },
    },
    {
      name: 'a square logo in a wide area',
      aspect: 1,
      area: { widthMm: 300, heightMm: 80 },
      box: { widthMm: 80, heightMm: 80, xMm: 110, yMm: 0 },
    },
  ])('$name', ({ aspect, area, box }) => {
    expect(logoBoxOf(aspect, area)).toEqual(box);
  });

  it('has no box without an aspect', () => {
    expect(logoBoxOf(0, { widthMm: 100, heightMm: 100 })).toBeNull();
  });
});
