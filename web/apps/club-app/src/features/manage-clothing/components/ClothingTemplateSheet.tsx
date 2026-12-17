import { KkPrintStage } from '@furria/ui/KkPrintStage';
import type { FC } from 'react';
import { NEUTRAL_COLOUR_HEX } from '../clothing-hub-copy';
import type { TemplateForm } from '../hooks/use-template-form';
import { PARTS_STAGE_LABEL } from '../print-copy';

interface ClothingTemplateSheetProps {
  form: TemplateForm;
}

export const ClothingTemplateSheet: FC<ClothingTemplateSheetProps> = ({ form }) => {
  const { area, sheet } = form;
  const colour = area.colourHex ?? NEUTRAL_COLOUR_HEX;
  const inOrder = [
    ...form.parts.filter((control) => !control.selected),
    ...form.parts.filter((control) => control.selected),
  ];
  const ink = form.parts.flatMap((control) => control.ink);
  const shapes = inOrder.map((control) => (
    <KkPrintStage.Area
      key={control.part.key}
      rect={control.placed}
      label={control.name}
      selected={control.selected}
      filled={false}
      onSelect={control.select}
      onChange={control.place}
    />
  ));

  return (
    <KkPrintStage>
      <KkPrintStage.Overlay label={PARTS_STAGE_LABEL} editable>
        <KkPrintStage.Sheet rect={sheet} colour={colour} />
        <KkPrintStage.Ink rect={sheet} printBox={area} layers={ink} />
        {shapes}
      </KkPrintStage.Overlay>
    </KkPrintStage>
  );
};
