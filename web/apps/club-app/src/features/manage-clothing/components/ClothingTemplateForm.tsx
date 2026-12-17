import { KkButton } from '@furria/ui/KkButton';
import { KkFormSection } from '@furria/ui/KkFormSection';
import { KkSwitchRow } from '@furria/ui/KkSwitchRow';
import { KkTextField } from '@furria/ui/KkTextField';
import Stack from '@mui/material/Stack';
import type { ChangeEvent, FC } from 'react';
import { CREATE_LABEL, SAVE_LABEL } from '../clothing-hub-copy';
import { CLOTHING_HUB_SPOTS } from '../clothing-hub-help-copy';
import type { TemplateFormInputs } from '../hooks/use-template-form';
import { useTemplateForm } from '../hooks/use-template-form';
import {
  TEMPLATE_ACTIVE_LABEL,
  TEMPLATE_NAME_LABEL,
  TEMPLATE_NAME_MAX,
  TEMPLATE_PANE_TITLE,
} from '../print-copy';
import { ClothingTemplateDelete } from './ClothingTemplateDelete';
import { ClothingTemplateParts } from './ClothingTemplateParts';

interface ClothingTemplateFormProps {
  inputs: TemplateFormInputs;
}

export const ClothingTemplateForm: FC<ClothingTemplateFormProps> = ({ inputs }) => {
  const form = useTemplateForm(inputs);
  const changeName = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>): void => {
    form.setName(event.target.value);
  };
  const submitLabel = form.isNew ? CREATE_LABEL : SAVE_LABEL;
  const remove =
    inputs.template === null ? null : (
      <ClothingTemplateDelete printTemplateId={inputs.template.printTemplateId} />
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
      <ClothingTemplateParts form={form} />
      <KkButton variant="contained" loading={form.saving} onClick={form.save}>
        {submitLabel}
      </KkButton>
      {remove}
    </Stack>
  );
};
