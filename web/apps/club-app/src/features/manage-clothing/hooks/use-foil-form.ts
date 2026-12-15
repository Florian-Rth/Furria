import type { KkChoiceChip } from '@furria/ui/KkChoiceChips';
import type { KkSwatch } from '@furria/ui/KkSwatchPicker';
import { useState } from 'react';
import type { PlotFoilMaterial } from '@/features/clothing/print-schemas';
import { PlotFoilMaterialSchema } from '@/features/clothing/print-schemas';
import { useClothingHubContext } from '../clothing-hub-context';
import { usePlotFoilChange, usePlotFoilCreation } from '../print-api';
import {
  FOIL_HEX_INVALID,
  FOIL_NAME_INVALID,
  FOIL_NAME_MAX,
  FOIL_PRESETS,
  MATERIAL_LABELS,
} from '../print-copy';
import type { PlotFoilFields } from '../print-requests';
import type { ManagedPlotFoil } from '../print-schemas';

const HEX_PATTERN = /^#[0-9A-Fa-f]{6}$/;
const DEFAULT_HEX = '#FFFFFF';

const SWATCHES: readonly KkSwatch[] = FOIL_PRESETS.map((preset) => ({
  id: preset.hex,
  label: preset.name,
  colour: preset.hex,
}));

const MATERIAL_CHOICES: readonly KkChoiceChip[] = PlotFoilMaterialSchema.options.map(
  (material) => ({ id: material, label: MATERIAL_LABELS[material] }),
);

export interface FoilForm {
  isNew: boolean;
  name: string;
  setName: (name: string) => void;
  nameError: string | undefined;
  colourHex: string;
  setColourHex: (hex: string) => void;
  hexError: string | undefined;
  previewHex: string;
  swatches: readonly KkSwatch[];
  swatchValue: string | null;
  chooseSwatch: (id: string) => void;
  material: PlotFoilMaterial;
  materialChoices: readonly KkChoiceChip[];
  chooseMaterial: (id: string) => void;
  isInStock: boolean;
  setInStock: (isInStock: boolean) => void;
  canSave: boolean;
  saving: boolean;
  save: () => void;
}

const nameFits = (name: string): boolean =>
  name.trim().length > 0 && name.trim().length <= FOIL_NAME_MAX;

export const useFoilForm = (foil: ManagedPlotFoil | null, nextSortOrder: number): FoilForm => {
  const hub = useClothingHubContext();
  const creation = usePlotFoilCreation();
  const change = usePlotFoilChange();
  const [name, setName] = useState(foil?.name ?? '');
  const [colourHex, setColourHex] = useState(foil?.colourHex ?? DEFAULT_HEX);
  const [material, setMaterial] = useState<PlotFoilMaterial>(foil?.material ?? 'flex');
  const [isInStock, setInStock] = useState(foil?.isInStock ?? true);
  const [touched, setTouched] = useState(false);
  const hexValid = HEX_PATTERN.test(colourHex);
  const nameValid = nameFits(name);
  const saving = creation.isPending || change.isPending;
  const fields: PlotFoilFields = {
    name: name.trim(),
    colourHex: colourHex.toUpperCase(),
    material,
    isInStock,
    sortOrder: foil?.sortOrder ?? nextSortOrder,
  };
  const swatchValue =
    SWATCHES.find((swatch) => swatch.colour.toUpperCase() === colourHex.toUpperCase())?.id ?? null;

  const save = (): void => {
    setTouched(true);
    if (!hexValid || !nameValid) {
      return;
    }
    if (foil === null) {
      void creation.mutateAsync(fields).then(
        (created) => {
          hub.openFoil(created.plotFoilId);
        },
        () => undefined,
      );
      return;
    }
    change.mutate({ plotFoilId: foil.plotFoilId, fields });
  };

  return {
    isNew: foil === null,
    name,
    setName,
    nameError: touched && !nameValid ? FOIL_NAME_INVALID : undefined,
    colourHex,
    setColourHex,
    hexError: hexValid ? undefined : FOIL_HEX_INVALID,
    previewHex: hexValid ? colourHex : DEFAULT_HEX,
    swatches: SWATCHES,
    swatchValue,
    chooseSwatch: (id) => {
      const preset = FOIL_PRESETS.find((candidate) => candidate.hex === id);
      setColourHex(id);
      if (preset !== undefined && name.trim() === '') {
        setName(preset.name);
      }
    },
    material,
    materialChoices: MATERIAL_CHOICES,
    chooseMaterial: (id) => {
      const next = PlotFoilMaterialSchema.safeParse(id);
      if (next.success) {
        setMaterial(next.data);
      }
    },
    isInStock,
    setInStock,
    canSave: !saving,
    saving,
    save,
  };
};
