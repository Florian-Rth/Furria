import type { KkGarmentSide } from '@furria/ui/garment-silhouette';
import type { KkImageSource } from '@furria/ui/image-source';
import { toImageSource } from '@furria/ui/image-source';
import type { KkSwatch } from '@furria/ui/KkSwatchPicker';
import { svgSourceOf } from '@/features/print-logos/print-logo-file';
import type { PrintLogo } from '@/features/print-logos/schemas';
import type { CartItem } from './cart-schemas';
import type { ClothingShopFoil } from './design-schemas';
import { LOGO_NEEDS_FOIL_LABEL } from './free-design-copy';
import type { ClothingShopArticle, ClothingShopVariant } from './schemas';
import { LOGO_PENDING_LABEL, LOGO_UNREADABLE_LABEL, logoRemoveLabelOf } from './template-copy';

const SQUARE = 1;
const LOGO_THUMB_SIZES = '3.5rem';

export interface DesignLogoChoice {
  printLogoId: number;
  label: string;
  image: KkImageSource | null;
  pendingLabel: string | null;
  removeLabel: string | null;
}

export interface LogoUsability {
  unreadable: ReadonlySet<number>;
  hasVectorFoil: boolean;
}

export const designCartItemOf = (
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

export const unusableLogoLabelOf = (logo: PrintLogo, usability: LogoUsability): string | null => {
  if (logo.isPending) {
    return LOGO_PENDING_LABEL;
  }
  if (logo.kind === 'vector' && !usability.hasVectorFoil) {
    return LOGO_NEEDS_FOIL_LABEL;
  }

  return usability.unreadable.has(logo.printLogoId) ? LOGO_UNREADABLE_LABEL : null;
};

export const designLogoChoiceOf = (
  logo: PrintLogo,
  usability: LogoUsability,
): DesignLogoChoice => ({
  printLogoId: logo.printLogoId,
  label: logo.ownerGroup?.name ?? logo.name,
  image:
    logo.svgMarkup === null
      ? toImageSource(logo.image, SQUARE, LOGO_THUMB_SIZES)
      : { src: svgSourceOf(logo.svgMarkup) },
  pendingLabel: unusableLogoLabelOf(logo, usability),
  removeLabel: logo.isMine ? logoRemoveLabelOf(logo.name) : null,
});

export const garmentPhotoOf = (
  article: ClothingShopArticle | null,
  side: KkGarmentSide,
): KkImageSource | null =>
  toImageSource(
    side === 'front' ? (article?.frontPhoto ?? null) : (article?.backPhoto ?? null),
    SQUARE,
  );

export const foilSwatchesOf = (foils: readonly ClothingShopFoil[]): KkSwatch[] =>
  foils.map((foil) => ({ id: String(foil.plotFoilId), label: foil.name, colour: foil.colourHex }));

export const foilNameOf = (foils: readonly ClothingShopFoil[], plotFoilId: number | null): string =>
  foils.find((foil) => foil.plotFoilId === plotFoilId)?.name ?? '';
