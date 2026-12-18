import { describe, expect, it } from 'vitest';
import type { FreeDesign } from './free-design';
import {
  clampPlacement,
  freeDesignDataOf,
  placedLayerOf,
  placementOfWire,
  restackedLayers,
  wireTransformOf,
} from './free-design';

describe('clampPlacement', () => {
  it.each([
    {
      name: 'keeps a layer that lies inside the area',
      placement: { cxMm: 100, cyMm: 80, rotationDeg: 0, scale: 1 },
      size: { widthMm: 60, heightMm: 20 },
      area: { widthMm: 280, heightMm: 300 },
      expected: { cxMm: 100, cyMm: 80, rotationDeg: 0, scale: 1 },
    },
    {
      name: 'pulls a layer back from the right edge',
      placement: { cxMm: 270, cyMm: 80, rotationDeg: 0, scale: 1 },
      size: { widthMm: 60, heightMm: 20 },
      area: { widthMm: 280, heightMm: 300 },
      expected: { cxMm: 250, cyMm: 80, rotationDeg: 0, scale: 1 },
    },
    {
      name: 'shrinks a layer wider than the area to its width',
      placement: { cxMm: 50, cyMm: 50, rotationDeg: 0, scale: 2 },
      size: { widthMm: 200, heightMm: 20 },
      area: { widthMm: 100, heightMm: 100 },
      expected: { cxMm: 50, cyMm: 50, rotationDeg: 0, scale: 0.5 },
    },
    {
      name: 'measures a quarter-turned layer by its height',
      placement: { cxMm: 50, cyMm: 100, rotationDeg: 90, scale: 1 },
      size: { widthMm: 200, heightMm: 20 },
      area: { widthMm: 100, heightMm: 120 },
      expected: { cxMm: 50, cyMm: 60, rotationDeg: 90, scale: 0.6 },
    },
    {
      name: 'grows a vanishing layer to the smallest cuttable side',
      placement: { cxMm: 50, cyMm: 50, rotationDeg: 0, scale: 0.01 },
      size: { widthMm: 100, heightMm: 50 },
      area: { widthMm: 100, heightMm: 100 },
      expected: { cxMm: 50, cyMm: 50, rotationDeg: 0, scale: 0.05 },
    },
    {
      name: 'turns past a half turn into the negative range',
      placement: { cxMm: 50, cyMm: 50, rotationDeg: 270, scale: 0.1 },
      size: { widthMm: 100, heightMm: 100 },
      area: { widthMm: 100, heightMm: 100 },
      expected: { cxMm: 50, cyMm: 50, rotationDeg: -90, scale: 0.1 },
    },
  ])('$name', ({ placement, size, area, expected }) => {
    const clamped = clampPlacement(placement, size, area);

    expect(clamped).toEqual({
      cxMm: expect.closeTo(expected.cxMm, 6),
      cyMm: expect.closeTo(expected.cyMm, 6),
      rotationDeg: expected.rotationDeg,
      scale: expect.closeTo(expected.scale, 6),
    });
  });

  it('keeps every corner of a turned layer inside the area', () => {
    const size = { widthMm: 120, heightMm: 40 };
    const area = { widthMm: 150, heightMm: 90 };
    const placed = clampPlacement({ cxMm: 140, cyMm: 10, rotationDeg: 30, scale: 3 }, size, area);
    const wire = wireTransformOf({ ...placed, ...size });
    const radians = (wire.rotationDeg * Math.PI) / 180;
    const corners = [
      [0, 0],
      [size.widthMm, 0],
      [size.widthMm, size.heightMm],
      [0, size.heightMm],
    ].map(([x = 0, y = 0]) => ({
      x: wire.xMm + wire.scale * (x * Math.cos(radians) - y * Math.sin(radians)),
      y: wire.yMm + wire.scale * (x * Math.sin(radians) + y * Math.cos(radians)),
    }));
    const tolerance = 1e-9;

    expect(
      corners.every(
        ({ x, y }) =>
          x >= -tolerance &&
          y >= -tolerance &&
          x <= area.widthMm + tolerance &&
          y <= area.heightMm + tolerance,
      ),
    ).toBe(true);
  });
});

describe('wireTransformOf', () => {
  it('turns the layer about its centre', () => {
    const wire = wireTransformOf({
      cxMm: 60,
      cyMm: 70,
      rotationDeg: 90,
      scale: 1,
      widthMm: 100,
      heightMm: 50,
    });

    expect(wire).toEqual({
      xMm: expect.closeTo(85, 9),
      yMm: expect.closeTo(20, 9),
      rotationDeg: 90,
      scale: 1,
    });
  });
});

describe('placementOfWire', () => {
  it('finds the centre of a stored turned layer again', () => {
    const size = { widthMm: 80, heightMm: 30 };
    const wire = { xMm: 41.5, yMm: 12.25, rotationDeg: -37, scale: 1.4 };

    expect(wireTransformOf({ ...placementOfWire(wire, size), ...size })).toEqual({
      xMm: expect.closeTo(41.5, 9),
      yMm: expect.closeTo(12.25, 9),
      rotationDeg: -37,
      scale: 1.4,
    });
  });
});

const shapeLayer = (id: string, printAreaId: number) => ({
  id,
  printAreaId,
  kind: 'shape' as const,
  shape: 'star' as const,
  pathData: 'M0 0L10 0L10 10Z',
  cxMm: 10,
  cyMm: 10,
  rotationDeg: 0,
  scale: 1,
  widthMm: 10,
  heightMm: 10,
  plotFoilId: 3,
});

describe('freeDesignDataOf', () => {
  it('is null without layers', () => {
    expect(freeDesignDataOf({ layers: [], nextId: 1 })).toBeNull();
  });

  it('groups the layers per print area in their drawing order', () => {
    const design: FreeDesign = {
      layers: [shapeLayer('a', 7), shapeLayer('b', 9), shapeLayer('c', 7)],
      nextId: 4,
    };

    expect(
      freeDesignDataOf(design)?.areas.map((area) => ({
        printAreaId: area.printAreaId,
        count: area.layers.length,
      })),
    ).toEqual([
      { printAreaId: 7, count: 2 },
      { printAreaId: 9, count: 1 },
    ]);
  });
});

describe('restackedLayers', () => {
  it.each([
    { direction: 'up' as const, id: 'a', order: ['c', 'b', 'a'] },
    { direction: 'down' as const, id: 'c', order: ['c', 'b', 'a'] },
    { direction: 'up' as const, id: 'c', order: ['a', 'b', 'c'] },
  ])('moves $id $direction past the next layer of its own area', ({ direction, id, order }) => {
    const layers = [shapeLayer('a', 7), shapeLayer('b', 9), shapeLayer('c', 7)];

    expect(restackedLayers(layers, id, direction).map((layer) => layer.id)).toEqual(order);
  });
});

describe('placedLayerOf', () => {
  const area = { widthMm: 100, heightMm: 100 };
  const name = {
    id: 'layer-1',
    printAreaId: 4,
    kind: 'text' as const,
    text: 'LENA',
    fontKey: 'block' as const,
    pathData: 'M0 0H200V70H0Z',
    cxMm: 50,
    cyMm: 50,
    rotationDeg: 0,
    scale: 0.4,
    widthMm: 200,
    heightMm: 70,
    capHeightMm: 70,
    intendedHeightMm: 35,
    plotFoilId: 3,
  };

  it.each([
    {
      name: 'shrinks a long text to the width of its area',
      typed: { text: 'MAXIMILIANE', widthMm: 500 },
      scale: 0.2,
    },
    {
      name: 'grows the text back to its intended height once it fits again',
      typed: { text: 'LEA', widthMm: 150 },
      scale: 0.5,
    },
  ])('$name', ({ typed, scale }) => {
    const placed = placedLayerOf(name, { ...name, ...typed }, area);

    expect({ scale: placed.scale, intendedHeightMm: placed.intendedHeightMm }).toEqual({
      scale: expect.closeTo(scale, 9),
      intendedHeightMm: 35,
    });
  });

  it.each([
    { name: 'takes a resize as the new intended height', asked: 0.3, scale: 0.3, intended: 21 },
    { name: 'keeps only what fits of a resize', asked: 0.9, scale: 0.5, intended: 35 },
  ])('$name', ({ asked, scale, intended }) => {
    const placed = placedLayerOf(name, { ...name, scale: asked }, area);

    expect({ scale: placed.scale, intendedHeightMm: placed.intendedHeightMm }).toEqual({
      scale: expect.closeTo(scale, 9),
      intendedHeightMm: expect.closeTo(intended, 9),
    });
  });

  it('keeps the intended height while a turn shrinks the text', () => {
    const short = { ...name, widthMm: 190, scale: 0.5 };
    const low = { widthMm: 100, heightMm: 80 };
    const turned = placedLayerOf(short, { ...short, rotationDeg: 90 }, low);
    const back = placedLayerOf(turned, { ...turned, rotationDeg: 0 }, low);

    expect([turned.scale < 0.5, back.scale, back.intendedHeightMm]).toEqual([
      true,
      expect.closeTo(0.5, 9),
      35,
    ]);
  });

  it('sets a new text at its intended height', () => {
    expect(placedLayerOf(null, { ...name, widthMm: 100 }, area).scale).toBeCloseTo(0.5, 9);
  });
});
