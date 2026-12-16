import type {
  KkPrintAreaFrame,
  KkPrintInkLayer,
  KkPrintRect,
} from '@furria/ui/print-stage-geometry';
import { printAreaFrameOf } from '@furria/ui/print-stage-geometry';
import type { PrintLogo } from '@/features/print-logos/schemas';
import type { ClothingShopFoil } from './design-schemas';
import type { FreeLayer } from './free-design';
import { wireLayerOf } from './free-design';
import { LOGO_TOOL_LABEL, SHAPE_LABELS } from './free-design-copy';
import { PLOT_FONT_LABELS } from './plot-fonts';
import type { PrintArea } from './print-schemas';
import { inkLayerOf } from './template-design';

export interface FreeAreaView {
  area: PrintArea;
  rect: KkPrintRect;
  frame: KkPrintAreaFrame;
}

export const rectOf = (area: PrintArea): KkPrintRect => ({
  left: area.rectLeft,
  top: area.rectTop,
  width: area.rectWidth,
  height: area.rectHeight,
});

export const areaViewOf = (area: PrintArea): FreeAreaView => {
  const rect = rectOf(area);

  return { area, rect, frame: printAreaFrameOf(rect, area.maxWidthMm, area.maxHeightMm) };
};

export const layerNameOf = (layer: FreeLayer, logos: readonly PrintLogo[]): string => {
  switch (layer.kind) {
    case 'text':
      return `${layer.text} · ${PLOT_FONT_LABELS[layer.fontKey]}`;
    case 'logo':
      return logos.find((logo) => logo.printLogoId === layer.printLogoId)?.name ?? LOGO_TOOL_LABEL;
    case 'shape':
      return SHAPE_LABELS[layer.shape];
  }
};

export const freeInkOf = (
  layer: FreeLayer,
  logos: readonly PrintLogo[],
  foils: readonly ClothingShopFoil[],
): KkPrintInkLayer | null => {
  const ink = inkLayerOf(wireLayerOf(layer), { logos, foils });

  return ink === null ? null : { ...ink, key: layer.id };
};

const HEX_COLOUR = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i;
const CHANNEL_MAX = 255;

const luminanceOf = (hex: string): number => {
  const match = HEX_COLOUR.exec(hex);
  if (match === null) {
    return 0.5;
  }
  const [red = 0, green = 0, blue = 0] = [match[1], match[2], match[3]].map(
    (channel) => Number.parseInt(channel ?? '0', 16) / CHANNEL_MAX,
  );

  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
};

export const contrastingFoilOf = (
  foils: readonly ClothingShopFoil[],
  fabricHex: string,
): number | null => {
  const fabric = luminanceOf(fabricHex);
  const ranked = [...foils].sort(
    (first, second) =>
      Math.abs(luminanceOf(second.colourHex) - fabric) -
      Math.abs(luminanceOf(first.colourHex) - fabric),
  );

  return ranked[0]?.plotFoilId ?? null;
};
