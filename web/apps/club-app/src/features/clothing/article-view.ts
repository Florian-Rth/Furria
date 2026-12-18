import type { ClothingColour, ClothingShopVariant } from './schemas';

export const coloursOf = (variants: readonly ClothingShopVariant[]): ClothingColour[] => {
  const seen = new Map<string, string>();

  for (const variant of variants) {
    if (!seen.has(variant.colourName)) {
      seen.set(variant.colourName, variant.colourHex);
    }
  }

  return [...seen].map(([colourName, colourHex]) => ({ colourName, colourHex }));
};

export const sizesOf = (
  variants: readonly ClothingShopVariant[],
  colourName: string | null,
): ClothingShopVariant[] => variants.filter((variant) => variant.colourName === colourName);

export const chosenColourOf = (
  colours: readonly ClothingColour[],
  picked: string | null,
): string | null =>
  colours.find((colour) => colour.colourName === picked)?.colourName ??
  colours[0]?.colourName ??
  null;

export const chosenVariantOf = (
  sizes: readonly ClothingShopVariant[],
  pickedSize: string | null,
): ClothingShopVariant | null => {
  const [onlySize] = sizes;

  if (sizes.length === 1 && onlySize !== undefined) {
    return onlySize;
  }

  return sizes.find((variant) => variant.size === pickedSize) ?? null;
};
