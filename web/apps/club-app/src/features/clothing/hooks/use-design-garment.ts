import type { KkSizeOption } from '@furria/ui/KkSizePicker';
import type { KkSwatch } from '@furria/ui/KkSwatchPicker';
import type { UseQueryResult } from '@tanstack/react-query';
import { useState } from 'react';
import { parsePositiveId } from '@/lib/positive-id';
import { useClothingArticleQuery } from '../api';
import { chosenColourOf, chosenVariantOf, coloursOf, sizesOf } from '../article-view';
import type { CartLine } from '../cart-schemas';
import type { ClothingDesignData } from '../design-schemas';
import type { ClothingShopArticle, ClothingShopVariant } from '../schemas';
import type { ClothingCart } from './use-clothing-cart';

const FALLBACK_COLOUR = '#9AA0A8';

export interface DesignGarment {
  articleId: number | null;
  query: UseQueryResult<ClothingShopArticle, Error>;
  article: ClothingShopArticle | null;
  redoLine: CartLine | null;
  redoDesign: ClothingDesignData | null;
  variant: ClothingShopVariant | null;
  colourName: string | null;
  colourHex: string;
  swatches: readonly KkSwatch[];
  pickColour: (colourName: string) => void;
  sizes: readonly KkSizeOption[];
  size: string | null;
  pickSize: (size: string) => void;
  garmentLabel: string;
}

export const useDesignGarment = (
  rawArticleId: string,
  variantId: number | null,
  redoKey: string | null,
  cart: ClothingCart,
): DesignGarment => {
  const articleId = parsePositiveId(rawArticleId);
  const query = useClothingArticleQuery(articleId);
  const [pickedColour, setPickedColour] = useState<string | null>(null);
  const [pickedSize, setPickedSize] = useState<string | null>(null);

  const article = query.data ?? null;
  const redoLine =
    redoKey === null
      ? null
      : (cart.lines.find(
          (line) => line.design?.designKey === redoKey && line.clothingArticleId === articleId,
        ) ?? null);
  const variants = article?.variants ?? [];
  const presetVariantId = variantId ?? redoLine?.clothingVariantId ?? null;
  const preset = variants.find((variant) => variant.clothingVariantId === presetVariantId) ?? null;
  const colours = coloursOf(variants);
  const colourName = chosenColourOf(colours, pickedColour ?? preset?.colourName ?? null);
  const colourVariants = sizesOf(variants, colourName);
  const variant = chosenVariantOf(colourVariants, pickedSize ?? preset?.size ?? null);

  return {
    articleId,
    query,
    article,
    redoLine,
    redoDesign: redoLine?.design?.data ?? null,
    variant,
    colourName,
    colourHex:
      colours.find((colour) => colour.colourName === colourName)?.colourHex ?? FALLBACK_COLOUR,
    swatches: colours.map((colour) => ({
      id: colour.colourName,
      label: colour.colourName,
      colour: colour.colourHex,
    })),
    pickColour: setPickedColour,
    sizes: colourVariants.map((entry) => ({
      id: entry.size,
      label: entry.size,
      muted: entry.availability === 'notInStock',
    })),
    size: variant?.size ?? null,
    pickSize: setPickedSize,
    garmentLabel: [colourName, variant?.size]
      .filter((part) => part !== undefined && part !== null)
      .join(' · '),
  };
};
