import { KkButton } from '@furria/ui/KkButton';
import { KkSwatchPicker } from '@furria/ui/KkSwatchPicker';
import { KkTextField } from '@furria/ui/KkTextField';
import Stack from '@mui/material/Stack';
import type { ChangeEvent, FC } from 'react';
import { ADD_LABEL, COLOUR_NAME_LABEL, NEW_COLOUR_LABEL } from '../clothing-hub-copy';
import type { VariantsEditor } from '../hooks/use-variants-editor';
import { COLOUR_NAME_MAX } from '../limits';

interface ClothingNewColourProps {
  editor: VariantsEditor;
}

export const ClothingNewColour: FC<ClothingNewColourProps> = ({ editor }) => {
  const changeName = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>): void => {
    editor.setColourName(event.target.value);
  };

  return (
    <Stack sx={{ gap: 1, minWidth: 0 }}>
      <KkSwatchPicker
        label={NEW_COLOUR_LABEL}
        swatches={editor.swatches}
        value={editor.swatchValue}
        onChange={editor.chooseSwatch}
      />
      <Stack direction="row" sx={{ gap: 1, alignItems: 'flex-start', minWidth: 0 }}>
        <KkTextField
          name="new-colour-name"
          label={COLOUR_NAME_LABEL}
          value={editor.colourName}
          onChange={changeName}
          maxLength={COLOUR_NAME_MAX}
          sx={{ flex: 1 }}
        />
        <KkButton variant="outlined" disabled={!editor.canAddColour} onClick={editor.addColour}>
          {ADD_LABEL}
        </KkButton>
      </Stack>
    </Stack>
  );
};
