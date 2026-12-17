import { KkAlert } from '@furria/ui/KkAlert';
import { KkChoiceChips } from '@furria/ui/KkChoiceChips';
import { KkFormSection } from '@furria/ui/KkFormSection';
import { KkRetryAlert } from '@furria/ui/KkRetryAlert';
import { KkSelectField } from '@furria/ui/KkSelectField';
import { KkText } from '@furria/ui/KkText';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { FONTS_FAILED_TEXT } from '@/features/clothing/template-copy';
import { CLOTHING_HUB_SPOTS } from '../clothing-hub-help-copy';
import type { TemplateForm } from '../hooks/use-template-form';
import {
  PART_ADD_TITLE,
  PARTS_LABEL,
  PARTS_TITLE,
  PLACEMENT_LABEL,
  referenceLineOf,
} from '../print-copy';
import { partKindChoices, partKindOf } from '../template-parts';
import { ClothingTemplatePart } from './ClothingTemplatePart';
import { ClothingTemplateSheet } from './ClothingTemplateSheet';

interface ClothingTemplatePartsProps {
  form: TemplateForm;
}

export const ClothingTemplateParts: FC<ClothingTemplatePartsProps> = ({ form }) => {
  const { area, selected } = form;
  const reference = referenceLineOf(area.maxWidthMm, area.maxHeightMm, area.articleName);
  const addChoices = partKindChoices.map((choice) => ({ ...choice, disabled: !form.canAdd }));
  const add = (id: string): void => {
    const kind = partKindOf(id);
    if (kind !== undefined) {
      form.add(kind);
    }
  };
  const partChoices = form.parts.map((control) => ({
    id: String(control.part.key),
    label: control.name,
  }));
  const selectPart = (id: string): void => {
    form.parts.find((control) => String(control.part.key) === id)?.select();
  };
  const selectedId = selected === null ? null : String(selected.part.key);
  const picks =
    form.parts.length === 0 ? null : (
      <KkChoiceChips
        label={PARTS_LABEL}
        choices={partChoices}
        value={selectedId}
        onChange={selectPart}
      />
    );
  const editor =
    selected === null ? null : (
      <ClothingTemplatePart key={selected.part.key} control={selected} clubLogos={form.clubLogos} />
    );
  const fontsFailure = form.fonts.failed ? (
    <KkRetryAlert message={FONTS_FAILED_TEXT} retrying={false} onRetry={form.fonts.retry} />
  ) : null;
  const error =
    form.partsError === undefined ? null : <KkAlert severity="error">{form.partsError}</KkAlert>;

  return (
    <KkFormSection title={PARTS_TITLE} landing={CLOTHING_HUB_SPOTS.templateSlots}>
      <KkSelectField
        name="template-placement"
        label={PLACEMENT_LABEL}
        value={form.placement}
        options={form.placementOptions}
        onChange={form.choosePlacement}
        helperText={reference}
      />
      <ClothingTemplateSheet form={form} />
      {fontsFailure}
      {picks}
      {editor}
      <Stack sx={{ gap: 1 }}>
        <KkText variant="subtitle2">{PART_ADD_TITLE}</KkText>
        <KkChoiceChips label={PART_ADD_TITLE} choices={addChoices} value={null} onChange={add} />
      </Stack>
      {error}
    </KkFormSection>
  );
};
