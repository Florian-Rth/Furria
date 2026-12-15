import { KkChoiceChips } from '@furria/ui/KkChoiceChips';
import { KkColourDot } from '@furria/ui/KkColourDot';
import { KkEyebrow } from '@furria/ui/KkEyebrow';
import { KkIconButton } from '@furria/ui/KkIconButton';
import { KkNumberField } from '@furria/ui/KkNumberField';
import { KkPanel } from '@furria/ui/KkPanel';
import { KkSelectField } from '@furria/ui/KkSelectField';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { PLOT_FONT_LABELS, PLOT_FONTS } from '@/features/clothing/plot-fonts';
import { PrintElementSchema } from '@/features/clothing/print-schemas';
import type { SlotControl } from '../hooks/use-template-form';
import {
  CHARS_STEP_LABELS,
  ELEMENT_LABELS,
  FONT_SAMPLE,
  NUMBER_SAMPLE,
  SLOT_DOWN,
  SLOT_ELEMENT_LABEL,
  SLOT_FOIL_LABEL,
  SLOT_FONT_LABEL,
  SLOT_MAX_CHARS_LABEL,
  SLOT_PLACEMENT_LABEL,
  SLOT_REMOVE,
  SLOT_TEXT_HEIGHT_LABEL,
  SLOT_UP,
  TEXT_HEIGHT_MAX_MM,
  TEXT_HEIGHT_MIN_MM,
  TEXT_HEIGHT_STEP_LABELS,
} from '../print-copy';
import { charsLimitOf } from '../template-draft';
import { ClothingFontPreview } from './ClothingFontPreview';

const ELEMENT_CHOICES = PrintElementSchema.options.map((element) => ({
  id: element,
  label: ELEMENT_LABELS[element],
}));
const FONT_OPTIONS = PLOT_FONTS.map((font) => ({ value: font, label: PLOT_FONT_LABELS[font] }));

interface ClothingTemplateSlotCardProps {
  control: SlotControl;
  position: number;
}

export const ClothingTemplateSlotCard: FC<ClothingTemplateSlotCardProps> = ({
  control,
  position,
}) => {
  const { slot } = control;
  const fieldName = `slot-${slot.key}`;
  const lettering =
    slot.element === 'logo' ? null : (
      <>
        <KkNumberField
          name={`${fieldName}-chars`}
          label={SLOT_MAX_CHARS_LABEL}
          value={slot.maxChars}
          onChange={control.setMaxChars}
          stepLabels={CHARS_STEP_LABELS}
          min={1}
          max={charsLimitOf(slot.element)}
        />
        <KkNumberField
          name={`${fieldName}-height`}
          label={SLOT_TEXT_HEIGHT_LABEL}
          value={slot.textHeightMm}
          onChange={control.setTextHeight}
          stepLabels={TEXT_HEIGHT_STEP_LABELS}
          min={TEXT_HEIGHT_MIN_MM}
          max={TEXT_HEIGHT_MAX_MM}
        />
        <KkSelectField
          name={`${fieldName}-font`}
          label={SLOT_FONT_LABEL}
          value={slot.fontKey}
          options={FONT_OPTIONS}
          onChange={control.chooseFont}
        />
        <ClothingFontPreview
          font={slot.fontKey}
          colourHex={control.foilHex}
          sample={slot.element === 'number' ? NUMBER_SAMPLE : FONT_SAMPLE}
        />
      </>
    );
  const foilDot = control.foilHex === null ? null : <KkColourDot colour={control.foilHex} />;

  return (
    <KkPanel variant="block">
      <Stack data-clothing-template-slot sx={{ gap: 1.5, minWidth: 0 }}>
        <Stack direction="row" sx={{ alignItems: 'center', gap: 0.5, minWidth: 0 }}>
          <KkEyebrow sx={{ flex: 1 }}>{`${SLOT_PLACEMENT_LABEL} ${position}`}</KkEyebrow>
          <KkIconButton
            label={SLOT_UP}
            icon="moveUp"
            size="small"
            disabled={control.isFirst}
            onClick={control.moveUp}
          />
          <KkIconButton
            label={SLOT_DOWN}
            icon="moveDown"
            size="small"
            disabled={control.isLast}
            onClick={control.moveDown}
          />
          <KkIconButton label={SLOT_REMOVE} icon="delete" size="small" onClick={control.remove} />
        </Stack>
        <KkSelectField
          name={`${fieldName}-placement`}
          label={SLOT_PLACEMENT_LABEL}
          value={slot.placement}
          options={control.placementOptions}
          onChange={control.choosePlacement}
        />
        <KkChoiceChips
          label={SLOT_ELEMENT_LABEL}
          choices={ELEMENT_CHOICES}
          value={slot.element}
          onChange={control.chooseElement}
        />
        {lettering}
        <Stack direction="row" sx={{ gap: 1, alignItems: 'center', minWidth: 0 }}>
          {foilDot}
          <KkSelectField
            name={`${fieldName}-foil`}
            label={SLOT_FOIL_LABEL}
            value={slot.plotFoilId === null ? '' : String(slot.plotFoilId)}
            options={control.foilOptions}
            onChange={control.chooseFoil}
            sx={{ flex: 1 }}
          />
        </Stack>
      </Stack>
    </KkPanel>
  );
};
