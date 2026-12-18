import type { ClothingVariantData } from './requests';
import type { ManagedClothingVariant } from './schemas';

export interface GridColour {
  name: string;
  hex: string;
}

export interface GridSize {
  size: string;
  surchargeCents: number;
}

export interface GridVariant {
  clothingVariantId: number | null;
  colourName: string;
  size: string;
  surchargeCents: number;
  isActive: boolean;
  isReferenced: boolean;
}

export interface VariantGrid {
  colours: readonly GridColour[];
  sizes: readonly GridSize[];
  variants: readonly GridVariant[];
}

export type GridCellState = 'absent' | 'active' | 'inactive';

const sameText = (first: string, second: string): boolean =>
  first.trim().toLocaleLowerCase('de') === second.trim().toLocaleLowerCase('de');

const unique = <TItem>(items: readonly TItem[], same: (a: TItem, b: TItem) => boolean): TItem[] =>
  items.filter((item, index) => items.findIndex((other) => same(item, other)) === index);

export const gridOf = (variants: readonly ManagedClothingVariant[]): VariantGrid => ({
  colours: unique(
    variants.map((variant) => ({ name: variant.colourName, hex: variant.colourHex })),
    (first, second) => sameText(first.name, second.name),
  ),
  sizes: unique(
    variants.map((variant) => ({ size: variant.size, surchargeCents: variant.surchargeCents })),
    (first, second) => sameText(first.size, second.size),
  ),
  variants: variants.map((variant) => ({
    clothingVariantId: variant.clothingVariantId,
    colourName: variant.colourName,
    size: variant.size,
    surchargeCents: variant.surchargeCents,
    isActive: variant.isActive,
    isReferenced: variant.isReferenced,
  })),
});

const variantAt = (grid: VariantGrid, colourName: string, size: string): GridVariant | undefined =>
  grid.variants.find(
    (variant) => sameText(variant.colourName, colourName) && sameText(variant.size, size),
  );

export const cellStateOf = (grid: VariantGrid, colourName: string, size: string): GridCellState => {
  const variant = variantAt(grid, colourName, size);

  if (variant === undefined) {
    return 'absent';
  }

  return variant.isActive ? 'active' : 'inactive';
};

export const surchargeOfSize = (grid: VariantGrid, size: string): number =>
  grid.sizes.find((known) => sameText(known.size, size))?.surchargeCents ?? 0;

export const isColourLocked = (grid: VariantGrid, colourName: string): boolean =>
  grid.variants.some((variant) => variant.isReferenced && sameText(variant.colourName, colourName));

export const isSizeLocked = (grid: VariantGrid, size: string): boolean =>
  grid.variants.some((variant) => variant.isReferenced && sameText(variant.size, size));

const freshVariant = (grid: VariantGrid, colourName: string, size: string): GridVariant => ({
  clothingVariantId: null,
  colourName,
  size,
  surchargeCents: surchargeOfSize(grid, size),
  isActive: true,
  isReferenced: false,
});

export const hasColour = (grid: VariantGrid, name: string): boolean =>
  grid.colours.some((colour) => sameText(colour.name, name));

export const hasSize = (grid: VariantGrid, size: string): boolean =>
  grid.sizes.some((known) => sameText(known.size, size));

export const withColour = (grid: VariantGrid, colour: GridColour): VariantGrid => {
  const name = colour.name.trim();

  if (name === '' || hasColour(grid, name)) {
    return grid;
  }

  return {
    colours: [...grid.colours, { name, hex: colour.hex }],
    sizes: grid.sizes,
    variants: [
      ...grid.variants,
      ...grid.sizes.map((known) => freshVariant(grid, name, known.size)),
    ],
  };
};

export const withSize = (grid: VariantGrid, sizeText: string): VariantGrid => {
  const size = sizeText.trim();

  if (size === '' || hasSize(grid, size)) {
    return grid;
  }

  return {
    colours: grid.colours,
    sizes: [...grid.sizes, { size, surchargeCents: 0 }],
    variants: [
      ...grid.variants,
      ...grid.colours.map((colour) => freshVariant(grid, colour.name, size)),
    ],
  };
};

export const withoutColour = (grid: VariantGrid, colourName: string): VariantGrid =>
  isColourLocked(grid, colourName)
    ? grid
    : {
        colours: grid.colours.filter((colour) => !sameText(colour.name, colourName)),
        sizes: grid.sizes,
        variants: grid.variants.filter((variant) => !sameText(variant.colourName, colourName)),
      };

export const withoutSize = (grid: VariantGrid, size: string): VariantGrid =>
  isSizeLocked(grid, size)
    ? grid
    : {
        colours: grid.colours,
        sizes: grid.sizes.filter((known) => !sameText(known.size, size)),
        variants: grid.variants.filter((variant) => !sameText(variant.size, size)),
      };

export const withSizeSurcharge = (
  grid: VariantGrid,
  size: string,
  surchargeCents: number,
): VariantGrid => ({
  colours: grid.colours,
  sizes: grid.sizes.map((known) =>
    sameText(known.size, size) ? { size: known.size, surchargeCents } : known,
  ),
  variants: grid.variants.map((variant) =>
    sameText(variant.size, size) ? { ...variant, surchargeCents } : variant,
  ),
});

const cycled = (variant: GridVariant): GridVariant | null => {
  if (variant.isActive) {
    return variant.clothingVariantId === null ? null : { ...variant, isActive: false };
  }

  return variant.isReferenced ? { ...variant, isActive: true } : null;
};

export const withCellCycled = (
  grid: VariantGrid,
  colourName: string,
  size: string,
): VariantGrid => {
  const variant = variantAt(grid, colourName, size);

  if (variant === undefined) {
    return { ...grid, variants: [...grid.variants, freshVariant(grid, colourName, size)] };
  }

  const next = cycled(variant);

  return {
    ...grid,
    variants: grid.variants.flatMap((known) => {
      if (known !== variant) {
        return [known];
      }

      return next === null ? [] : [next];
    }),
  };
};

export const variantsBodyOf = (grid: VariantGrid): ClothingVariantData[] =>
  grid.colours.flatMap((colour) =>
    grid.sizes.flatMap(({ size }) => {
      const variant = variantAt(grid, colour.name, size);

      return variant === undefined
        ? []
        : [
            {
              clothingVariantId: variant.clothingVariantId,
              colourName: colour.name,
              colourHex: colour.hex,
              size,
              surchargeCents: variant.surchargeCents,
              isActive: variant.isActive,
            },
          ];
    }),
  );
