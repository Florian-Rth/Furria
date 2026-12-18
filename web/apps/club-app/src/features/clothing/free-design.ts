import type { ClothingDesignData, ClothingDesignLayer } from './design-schemas';
import type { PlotFont } from './print-schemas';
import type { MmSize } from './slot-fit';

export type FreeShape = 'rectangle' | 'circle' | 'star' | 'heart';

export interface LayerPlacement {
  cxMm: number;
  cyMm: number;
  rotationDeg: number;
  scale: number;
}

interface FreeLayerFrame extends LayerPlacement, MmSize {
  id: string;
  printAreaId: number;
  plotFoilId: number | null;
}

export interface FreeTextLayer extends FreeLayerFrame {
  kind: 'text';
  text: string;
  fontKey: PlotFont;
  pathData: string;
  capHeightMm: number;
  intendedHeightMm: number;
}

export interface FreeLogoLayer extends FreeLayerFrame {
  kind: 'logo';
  printLogoId: number;
}

export interface FreeShapeLayer extends FreeLayerFrame {
  kind: 'shape';
  shape: FreeShape;
  pathData: string;
}

export type FreeLayer = FreeTextLayer | FreeLogoLayer | FreeShapeLayer;

export type NewFreeLayer = FreeLayer extends infer Layer
  ? Layer extends FreeLayer
    ? Omit<Layer, 'id'>
    : never
  : never;

export interface FreeDesign {
  layers: readonly FreeLayer[];
  nextId: number;
}

export type RestackDirection = 'up' | 'down';

export const EMPTY_FREE_DESIGN: FreeDesign = { layers: [], nextId: 1 };
export const MIN_LAYER_SIDE_MM = 5;
export const MAX_LAYERS_PER_AREA = 20;
export const MAX_LAYER_SCALE = 100;
export const MAX_LAYER_TEXT_CHARS = 60;

const FULL_TURN = 360;
const HALF_TURN = 180;
const RADIANS_PER_DEGREE = Math.PI / HALF_TURN;

const clamp = (value: number, low: number, high: number): number =>
  Math.min(high, Math.max(low, value));

export const normalisedDegreesOf = (degrees: number): number => {
  const turned = ((degrees % FULL_TURN) + FULL_TURN) % FULL_TURN;

  return turned > HALF_TURN ? turned - FULL_TURN : turned;
};

export const spanOf = (size: MmSize, rotationDeg: number): MmSize => {
  const radians = rotationDeg * RADIANS_PER_DEGREE;
  const cos = Math.abs(Math.cos(radians));
  const sin = Math.abs(Math.sin(radians));

  return {
    widthMm: size.widthMm * cos + size.heightMm * sin,
    heightMm: size.widthMm * sin + size.heightMm * cos,
  };
};

export const clampPlacement = (
  placement: LayerPlacement,
  size: MmSize,
  area: MmSize,
): LayerPlacement => {
  const rotationDeg = normalisedDegreesOf(placement.rotationDeg);
  const span = spanOf(size, rotationDeg);
  const largest = Math.max(size.widthMm, size.heightMm);
  const maxScale = Math.min(
    area.widthMm / span.widthMm,
    area.heightMm / span.heightMm,
    MAX_LAYER_SCALE,
  );
  const minScale = Math.min(MIN_LAYER_SIDE_MM / largest, maxScale);
  const scale = clamp(placement.scale, minScale, maxScale);
  const halfWidth = (span.widthMm * scale) / 2;
  const halfHeight = (span.heightMm * scale) / 2;

  return {
    cxMm: clamp(placement.cxMm, halfWidth, area.widthMm - halfWidth),
    cyMm: clamp(placement.cyMm, halfHeight, area.heightMm - halfHeight),
    rotationDeg,
    scale,
  };
};

export const placedLayerOf = <Layer extends FreeLayer | NewFreeLayer>(
  before: LayerPlacement | null,
  requested: Layer,
  area: MmSize,
): Layer => {
  const resized = before !== null && requested.scale !== before.scale;
  const scale =
    requested.kind === 'text' && !resized && requested.capHeightMm > 0
      ? requested.intendedHeightMm / requested.capHeightMm
      : requested.scale;
  const placed = clampPlacement({ ...requested, scale }, requested, area);
  const moved = { ...requested, ...placed };

  return requested.kind === 'text' && resized
    ? { ...moved, intendedHeightMm: requested.capHeightMm * placed.scale }
    : moved;
};

export const wireTransformOf = (
  layer: LayerPlacement & MmSize,
): Pick<ClothingDesignLayer, 'xMm' | 'yMm' | 'rotationDeg' | 'scale'> => {
  const radians = layer.rotationDeg * RADIANS_PER_DEGREE;
  const cos = Math.cos(radians);
  const sin = Math.sin(radians);
  const halfWidth = (layer.widthMm * layer.scale) / 2;
  const halfHeight = (layer.heightMm * layer.scale) / 2;

  return {
    xMm: layer.cxMm - (halfWidth * cos - halfHeight * sin),
    yMm: layer.cyMm - (halfWidth * sin + halfHeight * cos),
    rotationDeg: layer.rotationDeg,
    scale: layer.scale,
  };
};

export const placementOfWire = (
  wire: Pick<ClothingDesignLayer, 'xMm' | 'yMm' | 'rotationDeg' | 'scale'>,
  size: MmSize,
): LayerPlacement => {
  const radians = wire.rotationDeg * RADIANS_PER_DEGREE;
  const cos = Math.cos(radians);
  const sin = Math.sin(radians);
  const halfWidth = (size.widthMm * wire.scale) / 2;
  const halfHeight = (size.heightMm * wire.scale) / 2;

  return {
    cxMm: wire.xMm + halfWidth * cos - halfHeight * sin,
    cyMm: wire.yMm + halfWidth * sin + halfHeight * cos,
    rotationDeg: wire.rotationDeg,
    scale: wire.scale,
  };
};

export const wireLayerOf = (layer: FreeLayer): ClothingDesignLayer => {
  const base = { ...wireTransformOf(layer), plotFoilId: layer.plotFoilId };

  switch (layer.kind) {
    case 'text':
      return {
        ...base,
        kind: 'text',
        text: layer.text,
        fontKey: layer.fontKey,
        pathData: layer.pathData,
        printLogoId: null,
        boxWidthMm: null,
        boxHeightMm: null,
      };
    case 'logo':
      return {
        ...base,
        kind: 'logo',
        text: null,
        fontKey: null,
        pathData: null,
        printLogoId: layer.printLogoId,
        boxWidthMm: layer.widthMm,
        boxHeightMm: layer.heightMm,
      };
    case 'shape':
      return {
        ...base,
        kind: 'shape',
        text: null,
        fontKey: null,
        pathData: layer.pathData,
        printLogoId: null,
        boxWidthMm: null,
        boxHeightMm: null,
      };
  }
};

export const freeDesignDataOf = (design: FreeDesign): ClothingDesignData | null => {
  const areaIds = [...new Set(design.layers.map((layer) => layer.printAreaId))];
  const areas = areaIds.map((printAreaId) => ({
    printAreaId,
    layers: design.layers.filter((layer) => layer.printAreaId === printAreaId).map(wireLayerOf),
  }));

  return areas.length === 0 ? null : { printTemplateId: null, areas };
};

export const restackedLayers = (
  layers: readonly FreeLayer[],
  id: string,
  direction: RestackDirection,
): readonly FreeLayer[] => {
  const index = layers.findIndex((layer) => layer.id === id);
  const layer = layers[index];
  if (layer === undefined) {
    return layers;
  }
  const sameArea = layers
    .map((entry, at) => ({ entry, at }))
    .filter(({ entry }) => entry.printAreaId === layer.printAreaId);
  const position = sameArea.findIndex(({ at }) => at === index);
  const neighbour = sameArea[direction === 'up' ? position + 1 : position - 1];
  if (neighbour === undefined) {
    return layers;
  }
  const next = [...layers];
  next[index] = neighbour.entry;
  next[neighbour.at] = layer;

  return next;
};

export const layersInArea = (
  layers: readonly FreeLayer[],
  printAreaId: number,
): readonly FreeLayer[] => layers.filter((layer) => layer.printAreaId === printAreaId);

export const designTextsOfFree = (design: FreeDesign): string[] =>
  design.layers.flatMap((layer) => (layer.kind === 'text' ? [layer.text] : []));

const PATH_NUMBER = /-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi;

export const pathExtentOf = (pathData: string): MmSize | null => {
  const numbers = (pathData.match(PATH_NUMBER) ?? []).map(Number);
  const xs = numbers.filter((_, index) => index % 2 === 0);
  const ys = numbers.filter((_, index) => index % 2 === 1);
  if (xs.length === 0 || ys.length === 0) {
    return null;
  }

  return {
    widthMm: Math.max(...xs) - Math.min(...xs),
    heightMm: Math.max(...ys) - Math.min(...ys),
  };
};
