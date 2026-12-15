import { KkChoiceChips } from '@furria/ui/KkChoiceChips';
import { KkFormSection } from '@furria/ui/KkFormSection';
import { KkText } from '@furria/ui/KkText';
import { KkTextField } from '@furria/ui/KkTextField';
import Stack from '@mui/material/Stack';
import type { ChangeEvent, FC } from 'react';
import type { FreeTextLayer } from '../free-design';
import { MAX_LAYER_TEXT_CHARS } from '../free-design';
import { useFreeDesignContext } from '../free-design-context';
import { FONT_LABEL, LAYER_HEADING, TEXT_FIELD_LABEL } from '../free-design-copy';

interface ClothingFreeDesignTextFieldsProps {
  layer: FreeTextLayer;
}

export const ClothingFreeDesignTextFields: FC<ClothingFreeDesignTextFieldsProps> = ({ layer }) => {
  const page = useFreeDesignContext();
  const changeText = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>): void => {
    page.setText(event.target.value);
  };

  return (
    <KkFormSection title={LAYER_HEADING}>
      <KkTextField
        name="free-text"
        label={TEXT_FIELD_LABEL}
        value={layer.text}
        onChange={changeText}
        autoComplete="off"
        maxLength={MAX_LAYER_TEXT_CHARS}
      />
      <Stack sx={{ gap: 0.75 }}>
        <KkText variant="subtitle2">{FONT_LABEL}</KkText>
        <KkChoiceChips
          label={FONT_LABEL}
          choices={page.fontChoices}
          value={layer.fontKey}
          onChange={page.setFont}
        />
      </Stack>
    </KkFormSection>
  );
};
