import type { KkPrintBox, KkPrintInkLayer, KkPrintRect } from '@furria/ui/print-stage-geometry';
import { formatEuroCents } from '@/lib/money';
import type {
  ClothingDesignData,
  ClothingDesignDocument,
  ClothingDesignDocumentLayer,
  ClothingDesignSummary,
} from './design-schemas';
import type { PrintArea } from './print-schemas';
import type { InkInputs } from './template-design';
import { inkLayerOf, logoSourceOf } from './template-design';

export interface DesignPlate {
  key: string;
  name: string;
  caption: string | null;
  rect: KkPrintRect;
  printBox: KkPrintBox;
  ink: readonly KkPrintInkLayer[];
}

const PLATE_SHARE = 0.84;
const MM_PER_CM = 10;
const FALLBACK_INK = '#8A9099';

export const plateRectOf = (maxWidthMm: number, maxHeightMm: number): KkPrintRect => {
  const wide = maxWidthMm >= maxHeightMm;
  const width = wide ? PLATE_SHARE : (PLATE_SHARE * maxWidthMm) / maxHeightMm;
  const height = wide ? (PLATE_SHARE * maxHeightMm) / maxWidthMm : PLATE_SHARE;

  return { left: (1 - width) / 2, top: (1 - height) / 2, width, height };
};

const transformOf = (layer: ClothingDesignDocumentLayer) => ({
  xMm: layer.xMm,
  yMm: layer.yMm,
  rotationDeg: layer.rotationDeg,
  scale: layer.scale,
});

const documentInkOf = (
  layer: ClothingDesignDocumentLayer,
  index: number,
): KkPrintInkLayer | null => {
  const key = `layer-${index}`;
  if (layer.kind !== 'logo') {
    return layer.pathData === null
      ? null
      : {
          key,
          kind: 'path',
          pathData: layer.pathData,
          colour: layer.foil?.colourHex ?? FALLBACK_INK,
          transform: transformOf(layer),
        };
  }
  const src = layer.logo === null ? null : logoSourceOf(layer.logo);

  return src === null
    ? null
    : {
        key,
        kind: 'image',
        src,
        widthMm: layer.boxWidthMm ?? 0,
        heightMm: layer.boxHeightMm ?? 0,
        colour: layer.foil?.colourHex ?? null,
        transform: transformOf(layer),
      };
};

export const heightTextOf = (heightMm: number): string => `${Math.ceil(heightMm / MM_PER_CM)} cm`;

export const documentPlatesOf = (design: ClothingDesignDocument): DesignPlate[] =>
  design.areas.map((area) => ({
    key: `area-${area.printAreaId}`,
    name: area.name,
    caption: `${heightTextOf(area.designHeightMm)} · ${formatEuroCents(area.priceCents)}`,
    rect: plateRectOf(area.maxWidthMm, area.maxHeightMm),
    printBox: { maxWidthMm: area.maxWidthMm, maxHeightMm: area.maxHeightMm },
    ink: area.layers.flatMap((layer, index) => {
      const ink = documentInkOf(layer, index);
      return ink === null ? [] : [ink];
    }),
  }));

export const cartPlatesOf = (
  design: ClothingDesignData,
  areas: readonly PrintArea[],
  inputs: InkInputs,
): DesignPlate[] =>
  design.areas.flatMap((designArea) => {
    const area = areas.find((entry) => entry.printAreaId === designArea.printAreaId);
    if (area === undefined) {
      return [];
    }

    return [
      {
        key: `area-${area.printAreaId}`,
        name: area.name,
        caption: null,
        rect: plateRectOf(area.maxWidthMm, area.maxHeightMm),
        printBox: { maxWidthMm: area.maxWidthMm, maxHeightMm: area.maxHeightMm },
        ink: designArea.layers.flatMap((layer, index) => {
          const ink = inkLayerOf(layer, inputs);
          return ink === null ? [] : [{ ...ink, key: `layer-${index}` }];
        }),
      },
    ];
  });

export const designTextsOfSummary = (design: ClothingDesignSummary): string[] =>
  design.areas.flatMap((area) =>
    area.layers.flatMap((layer) => (layer.text === null || layer.text === '' ? [] : [layer.text])),
  );

const HEX_COLOUR = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i;
const LIGHT_FABRIC_FROM = 0.55;
const DARK_OUTLINE = 'rgba(0, 0, 0, 0.45)';
const LIGHT_OUTLINE = 'rgba(255, 255, 255, 0.55)';
const CHANNEL_MAX = 255;

export const outlineColourOf = (fabric: string): string => {
  const match = HEX_COLOUR.exec(fabric);
  if (match === null) {
    return DARK_OUTLINE;
  }
  const [red, green, blue] = [match[1], match[2], match[3]].map(
    (channel) => Number.parseInt(channel ?? '0', 16) / CHANNEL_MAX,
  );
  const luminance = 0.2126 * (red ?? 0) + 0.7152 * (green ?? 0) + 0.0722 * (blue ?? 0);

  return luminance >= LIGHT_FABRIC_FROM ? DARK_OUTLINE : LIGHT_OUTLINE;
};
