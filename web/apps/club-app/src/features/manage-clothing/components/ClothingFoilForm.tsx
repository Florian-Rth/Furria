import { KkButton } from '@furria/ui/KkButton';
import { KkChoiceChips } from '@furria/ui/KkChoiceChips';
import { KkColourDot } from '@furria/ui/KkColourDot';
import { KkFormSection } from '@furria/ui/KkFormSection';
import { KkSwatchPicker } from '@furria/ui/KkSwatchPicker';
import { KkSwitchRow } from '@furria/ui/KkSwitchRow';
import { KkTextField } from '@furria/ui/KkTextField';
import Stack from '@mui/material/Stack';
import type { ChangeEvent, FC } from 'react';
import { CREATE_LABEL, SAVE_LABEL } from '../clothing-hub-copy';
import { CLOTHING_HUB_SPOTS } from '../clothing-hub-help-copy';
import { useFoilForm } from '../hooks/use-foil-form';
import {
  FOIL_COLOUR_LABEL,
  FOIL_HEX_LABEL,
  FOIL_IN_STOCK_LABEL,
  FOIL_IN_STOCK_NOTE,
  FOIL_MATERIAL_LABEL,
  FOIL_NAME_LABEL,
  FOIL_NAME_MAX,
  FOIL_PANE_TITLE,
} from '../print-copy';
import type { ManagedPlotFoil } from '../print-schemas';
import { ClothingFoilRemove } from './ClothingFoilRemove';

type TextChange = ChangeEvent<HTMLInputElement | HTMLTextAreaElement>;

interface ClothingFoilFormProps {
  foil: ManagedPlotFoil | null;
  nextSortOrder: number;
}

export const ClothingFoilForm: FC<ClothingFoilFormProps> = ({ foil, nextSortOrder }) => {
  const form = useFoilForm(foil, nextSortOrder);
  const changeName = (event: TextChange): void => {
    form.setName(event.target.value);
  };
  const changeHex = (event: TextChange): void => {
    form.setColourHex(event.target.value.trim());
  };
  const submitLabel = form.isNew ? CREATE_LABEL : SAVE_LABEL;
  const remove = foil === null ? null : <ClothingFoilRemove foil={foil} />;

  return (
    <Stack sx={{ gap: 2.5, minWidth: 0 }}>
      <KkFormSection title={FOIL_PANE_TITLE} landing={CLOTHING_HUB_SPOTS.foilForm}>
        <KkTextField
          name="foil-name"
          label={FOIL_NAME_LABEL}
          value={form.name}
          onChange={changeName}
          maxLength={FOIL_NAME_MAX}
          required
          error={form.nameError !== undefined}
          helperText={form.nameError}
        />
        <KkSwatchPicker
          label={FOIL_COLOUR_LABEL}
          swatches={form.swatches}
          value={form.swatchValue}
          onChange={form.chooseSwatch}
        />
        <Stack direction="row" sx={{ gap: 1.5, alignItems: 'center', minWidth: 0 }}>
          <KkColourDot colour={form.previewHex} />
          <KkTextField
            name="foil-hex"
            label={FOIL_HEX_LABEL}
            value={form.colourHex}
            onChange={changeHex}
            maxLength={7}
            error={form.hexError !== undefined}
            helperText={form.hexError}
            sx={{ flex: 1 }}
          />
        </Stack>
        <KkChoiceChips
          label={FOIL_MATERIAL_LABEL}
          choices={form.materialChoices}
          value={form.material}
          onChange={form.chooseMaterial}
        />
        <KkSwitchRow
          label={FOIL_IN_STOCK_LABEL}
          checked={form.isInStock}
          onChange={form.setInStock}
          description={FOIL_IN_STOCK_NOTE}
        />
        <KkButton
          variant="contained"
          disabled={!form.canSave}
          loading={form.saving}
          onClick={form.save}
        >
          {submitLabel}
        </KkButton>
      </KkFormSection>
      {remove}
    </Stack>
  );
};
