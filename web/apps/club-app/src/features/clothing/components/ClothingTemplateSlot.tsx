import { KkFormSection } from '@furria/ui/KkFormSection';
import { KkTextField } from '@furria/ui/KkTextField';
import type { ChangeEvent, FC } from 'react';
import type { ClothingTemplatePage, TemplateSlotView } from '../hooks/use-clothing-template-page';
import { charsHint, SLOT_ELEMENT_LABELS, slotHeading } from '../template-copy';
import { ClothingFoilChoice } from './ClothingFoilChoice';
import { ClothingLogoChoices } from './ClothingLogoChoices';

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
  const title = slotHeading(slot.element, slot.areaName);
  const label = SLOT_ELEMENT_LABELS[slot.element];
  const foilName = page.foilNameOf(slot.foilId);
  const field =
    slot.element === 'logo' ? (
      <ClothingLogoChoices
        slot={slot}
        choices={page.logoChoices}
        uploading={page.upload.uploading}
        onRemove={page.logoHide.ask}
      />
    ) : (
      <KkTextField
        name={`slot-${slot.placement}`}
        label={label}
        value={slot.text}
        onChange={changeText}
        inputMode={inputMode}
        autoComplete="off"
        maxLength={maxLength}
        helperText={hint}
      />
    );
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
