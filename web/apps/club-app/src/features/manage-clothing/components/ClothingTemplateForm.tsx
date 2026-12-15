import { KkAlert } from '@furria/ui/KkAlert';
import { KkButton } from '@furria/ui/KkButton';
import { KkFormSection } from '@furria/ui/KkFormSection';
import { KkSwitchRow } from '@furria/ui/KkSwitchRow';
import { KkTextField } from '@furria/ui/KkTextField';
import Stack from '@mui/material/Stack';
import type { ChangeEvent, FC } from 'react';
import { CREATE_LABEL, SAVE_LABEL } from '../clothing-hub-copy';
import { CLOTHING_HUB_SPOTS } from '../clothing-hub-help-copy';
import { useTemplateForm } from '../hooks/use-template-form';
import {
  SLOT_ADD,
  SLOTS_TITLE,
  TEMPLATE_ACTIVE_LABEL,
  TEMPLATE_NAME_LABEL,
  TEMPLATE_NAME_MAX,
  TEMPLATE_PANE_TITLE,
} from '../print-copy';
import type { ManagedPlotFoil, ManagedPrintTemplate } from '../print-schemas';
import { ClothingTemplateDelete } from './ClothingTemplateDelete';
import { ClothingTemplateSlotCard } from './ClothingTemplateSlotCard';

interface ClothingTemplateFormProps {
  template: ManagedPrintTemplate | null;
  foils: readonly ManagedPlotFoil[];
  nextSortOrder: number;
}

export const ClothingTemplateForm: FC<ClothingTemplateFormProps> = ({
  template,
  foils,
  nextSortOrder,
}) => {
  const form = useTemplateForm(template, foils, nextSortOrder);
  const changeName = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>): void => {
    form.setName(event.target.value);
  };
  const cards = form.slots.map((control, index) => (
    <ClothingTemplateSlotCard key={control.slot.key} control={control} position={index + 1} />
  ));
  const slotsError =
    form.slotsError === undefined ? null : <KkAlert severity="error">{form.slotsError}</KkAlert>;
  const submitLabel = form.isNew ? CREATE_LABEL : SAVE_LABEL;
  const remove =
    template === null ? null : (
      <ClothingTemplateDelete printTemplateId={template.printTemplateId} />
    );

  return (
    <Stack sx={{ gap: 2.5, minWidth: 0 }}>
      <KkFormSection title={TEMPLATE_PANE_TITLE} landing={CLOTHING_HUB_SPOTS.templateForm}>
        <KkTextField
          name="template-name"
          label={TEMPLATE_NAME_LABEL}
          value={form.name}
          onChange={changeName}
          maxLength={TEMPLATE_NAME_MAX}
          required
          error={form.nameError !== undefined}
          helperText={form.nameError}
        />
        <KkSwitchRow
          label={TEMPLATE_ACTIVE_LABEL}
          checked={form.isActive}
          onChange={form.setActive}
        />
      </KkFormSection>
      <KkFormSection title={SLOTS_TITLE} landing={CLOTHING_HUB_SPOTS.templateSlots}>
        {cards}
        <KkButton
          variant="outlined"
          disabled={!form.canAddSlot}
          onClick={form.addSlot}
          sx={{ alignSelf: 'flex-start' }}
        >
          {SLOT_ADD}
        </KkButton>
      </KkFormSection>
      {slotsError}
      <KkButton variant="contained" loading={form.saving} onClick={form.save}>
        {submitLabel}
      </KkButton>
      {remove}
    </Stack>
  );
};
