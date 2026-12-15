import type { KkImageSource } from '@furria/ui/image-source';
import { toImageSource } from '@furria/ui/image-source';
import type {
  KkPrintAreaFrame,
  KkPrintInkLayer,
  KkPrintRect,
} from '@furria/ui/print-stage-geometry';
import { printAreaFrameOf } from '@furria/ui/print-stage-geometry';
import { svgSourceOf } from '@/features/manage-clothing/print-logo-file';
import type { PrintLogo } from '@/features/manage-clothing/print-schemas';
import type { CartItem } from './cart-schemas';
import type { ClothingShopFoil } from './design-schemas';
import type { FreeLayer } from './free-design';
import { wireLayerOf } from './free-design';
import { LOGO_TOOL_LABEL, SHAPE_LABELS } from './free-design-copy';
import { PLOT_FONT_LABELS } from './plot-fonts';
import type { PrintArea } from './print-schemas';
import type { ClothingShopArticle, ClothingShopVariant } from './schemas';
import { inkLayerOf } from './template-design';

const SQUARE = 1;
const LOGO_THUMB_SIZES = '3.5rem';

export interface FreeLogoChoice {
  printLogoId: number;
  label: string;
  image: KkImageSource | null;
  pendingLabel: string | null;
  removeLabel: string | null;
}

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

export const freeCartItemOf = (
  article: ClothingShopArticle,
  variant: ClothingShopVariant,
): CartItem => ({
  clothingVariantId: variant.clothingVariantId,
  clothingArticleId: article.clothingArticleId,
  articleName: article.name,
  kind: article.kind,
  silhouette: article.silhouette,
  colourName: variant.colourName,
  colourHex: variant.colourHex,
  size: variant.size,
  unitPriceCents: variant.priceCents,
});

export const freeLogoChoiceOf = (
  logo: PrintLogo,
  unusableLabel: string | null,
  removeLabelOf: (name: string) => string,
): FreeLogoChoice => ({
  printLogoId: logo.printLogoId,
  label: logo.ownerGroup?.name ?? logo.name,
  image:
    logo.svgMarkup === null
      ? toImageSource(logo.image, SQUARE, LOGO_THUMB_SIZES)
      : { src: svgSourceOf(logo.svgMarkup) },
  pendingLabel: unusableLabel,
  removeLabel: logo.isMine ? removeLabelOf(logo.name) : null,
});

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

export const photoOfSide = (
  article: ClothingShopArticle,
  side: 'front' | 'back',
): KkImageSource | null =>
  toImageSource(side === 'front' ? article.frontPhoto : article.backPhoto, SQUARE);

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
