import type { KkChoiceChip } from '@furria/ui/KkChoiceChips';
import type { KkSwatch } from '@furria/ui/KkSwatchPicker';
import { useState } from 'react';
import { useClothingVariants } from '../api';
import { COLOUR_PRESETS } from '../clothing-hub-copy';
import { SURCHARGE_MAX_CENTS } from '../limits';
import { centsOfEuroText, euroTextOf } from '../price-text';
import type { ManagedClothingArticle } from '../schemas';
import type { GridCellState, VariantGrid } from '../variant-grid';
import {
  cellStateOf,
  gridOf,
  hasColour,
  hasSize,
  isColourLocked,
  isSizeLocked,
  surchargeOfSize,
  variantsBodyOf,
  withCellCycled,
  withColour,
  withoutColour,
  withoutSize,
  withSize,
  withSizeSurcharge,
} from '../variant-grid';

const STANDARD_SIZES: readonly string[] = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL'];

export interface VariantColourRow {
  name: string;
  hex: string;
  locked: boolean;
  cells: readonly { size: string; state: GridCellState }[];
}

export interface VariantSizeRow {
  size: string;
  locked: boolean;
  surchargeText: string;
  surchargeInvalid: boolean;
}

export interface VariantsEditor {
  sizes: readonly string[];
  colourRows: readonly VariantColourRow[];
  sizeRows: readonly VariantSizeRow[];
  cycle: (colourName: string, size: string) => void;
  removeColour: (name: string) => void;
  removeSize: (size: string) => void;
  setSurcharge: (size: string, text: string) => void;
  swatches: readonly KkSwatch[];
  swatchValue: string | null;
  chooseSwatch: (id: string) => void;
  colourName: string;
  setColourName: (name: string) => void;
  canAddColour: boolean;
  addColour: () => void;
  sizeChoices: readonly KkChoiceChip[];
  addStandardSize: (size: string) => void;
  sizeText: string;
  setSizeText: (text: string) => void;
  canAddSize: boolean;
  addSize: () => void;
  dirty: boolean;
  canSave: boolean;
  saving: boolean;
  save: () => void;
}

const SWATCHES: readonly KkSwatch[] = COLOUR_PRESETS.map((preset) => ({
  id: preset.hex,
  label: preset.name,
  colour: preset.hex,
}));

export const useVariantsEditor = (article: ManagedClothingArticle): VariantsEditor => {
  const saving = useClothingVariants();
  const [grid, setGrid] = useState<VariantGrid>(() => gridOf(article.variants));
  const [surchargeTexts, setSurchargeTexts] = useState<Readonly<Record<string, string>>>({});
  const [dirty, setDirty] = useState(false);
  const [swatch, setSwatch] = useState<string | null>(null);
  const [colourName, setColourName] = useState('');
  const [sizeText, setSizeText] = useState('');

  const change = (next: VariantGrid): void => {
    setGrid(next);
    setDirty(true);
  };

  const surchargeTextOf = (size: string): string =>
    surchargeTexts[size] ?? euroTextOf(surchargeOfSize(grid, size));
  const surchargeInvalidOf = (size: string): boolean => {
    const cents = centsOfEuroText(surchargeTextOf(size));
    return cents === null || cents > SURCHARGE_MAX_CENTS;
  };
  const sizes = grid.sizes.map((known) => known.size);
  const anyInvalid = sizes.some(surchargeInvalidOf);

  return {
    sizes,
    colourRows: grid.colours.map((colour) => ({
      name: colour.name,
      hex: colour.hex,
      locked: isColourLocked(grid, colour.name),
      cells: sizes.map((size) => ({ size, state: cellStateOf(grid, colour.name, size) })),
    })),
    sizeRows: sizes.map((size) => ({
      size,
      locked: isSizeLocked(grid, size),
      surchargeText: surchargeTextOf(size),
      surchargeInvalid: surchargeInvalidOf(size),
    })),
    cycle: (name, size) => {
      change(withCellCycled(grid, name, size));
    },
    removeColour: (name) => {
      change(withoutColour(grid, name));
    },
    removeSize: (size) => {
      change(withoutSize(grid, size));
    },
    setSurcharge: (size, text) => {
      setSurchargeTexts((current) => ({ ...current, [size]: text }));
      const cents = centsOfEuroText(text);
      if (cents !== null && cents <= SURCHARGE_MAX_CENTS) {
        change(withSizeSurcharge(grid, size, cents));
      } else {
        setDirty(true);
      }
    },
    swatches: SWATCHES,
    swatchValue: swatch,
    chooseSwatch: (id) => {
      setSwatch(id);
      const preset = COLOUR_PRESETS.find((known) => known.hex === id);
      if (preset !== undefined) {
        setColourName(preset.name);
      }
    },
    colourName,
    setColourName,
    canAddColour: swatch !== null && colourName.trim() !== '' && !hasColour(grid, colourName),
    addColour: () => {
      if (swatch === null) {
        return;
      }
      change(withColour(grid, { name: colourName, hex: swatch }));
      setSwatch(null);
      setColourName('');
    },
    sizeChoices: STANDARD_SIZES.filter((size) => !hasSize(grid, size)).map((size) => ({
      id: size,
      label: size,
    })),
    addStandardSize: (size) => {
      change(withSize(grid, size));
    },
    sizeText,
    setSizeText,
    canAddSize: sizeText.trim() !== '' && !hasSize(grid, sizeText),
    addSize: () => {
      change(withSize(grid, sizeText));
      setSizeText('');
    },
    dirty,
    canSave: dirty && !anyInvalid && !saving.isPending,
    saving: saving.isPending,
    save: () => {
      saving.mutate({
        clothingArticleId: article.clothingArticleId,
        variantsVersion: article.variantsVersion,
        variants: variantsBodyOf(grid),
      });
    },
  };
};
