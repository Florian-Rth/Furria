import { KkFormSection } from '@furria/ui/KkFormSection';
import { KkTextField } from '@furria/ui/KkTextField';
import type { ChangeEvent, FC } from 'react';
import type { ClothingTemplatePage, TemplateSlotView } from '../hooks/use-clothing-template-page';
import { charsHint, GROUP_NAME_LABEL, SLOT_ELEMENT_LABELS, slotHeading } from '../template-copy';
import { ClothingFoilChoice } from './ClothingFoilChoice';
import { ClothingLogoChoices } from './ClothingLogoChoices';
import { ClothingTemplateGroup } from './ClothingTemplateGroup';

interface ClothingTemplateSlotProps {
  slot: TemplateSlotView;
  page: ClothingTemplatePage;
}

export const ClothingTemplateSlot: FC<ClothingTemplateSlotProps> = ({ slot, page }) => {
  const changeText = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>): void => {
    slot.setText(event.target.value);
  };
  const inputMode = slot.element === 'number' ? 'numeric' : 'text';
  const maxLength = slot.maxChars ?? undefined;
  const hint = charsHint(Array.from(slot.text).length, slot.maxChars);
  const label = slot.group === null ? SLOT_ELEMENT_LABELS[slot.element] : GROUP_NAME_LABEL;
  const title = slotHeading(label, slot.areaName);
  const foilName = page.foilNameOf(slot.foilId);
  const memberField =
    slot.element === 'logo' ? (
      <ClothingLogoChoices
        slot={slot}
        choices={page.logoChoices}
        uploading={page.upload.uploading}
        onRemove={page.logoHide.ask}
      />
    ) : (
      <KkTextField
        name={`slot-${slot.key}`}
        label={label}
        value={slot.text}
        onChange={changeText}
        inputMode={inputMode}
        autoComplete="off"
        maxLength={maxLength}
        helperText={hint}
      />
    );
  const field = slot.group === null ? memberField : <ClothingTemplateGroup group={slot.group} />;
  const foil = slot.needsFoil ? (
    <ClothingFoilChoice
      swatches={page.foilSwatches}
      foilId={slot.foilId}
      foilName={foilName}
      onChange={slot.pickFoil}
    />
  ) : null;

  return (
    <KkFormSection title={title}>
      {field}
      {foil}
    </KkFormSection>
  );
};
