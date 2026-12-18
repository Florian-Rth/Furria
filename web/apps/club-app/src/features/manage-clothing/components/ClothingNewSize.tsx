import { KkButton } from '@furria/ui/KkButton';
import { KkChoiceChips } from '@furria/ui/KkChoiceChips';
import { KkTextField } from '@furria/ui/KkTextField';
import Stack from '@mui/material/Stack';
import type { ChangeEvent, FC } from 'react';
import { ADD_LABEL, NEW_SIZE_LABEL } from '../clothing-hub-copy';
import type { VariantsEditor } from '../hooks/use-variants-editor';
import { SIZE_MAX } from '../limits';

interface ClothingNewSizeProps {
  editor: VariantsEditor;
}

export const ClothingNewSize: FC<ClothingNewSizeProps> = ({ editor }) => {
  const changeSize = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>): void => {
    editor.setSizeText(event.target.value);
  };
  const standard =
    editor.sizeChoices.length === 0 ? null : (
      <KkChoiceChips
        label={NEW_SIZE_LABEL}
        choices={editor.sizeChoices}
        value={null}
        onChange={editor.addStandardSize}
      />
    );

  return (
    <Stack sx={{ gap: 1, minWidth: 0 }}>
      {standard}
      <Stack direction="row" sx={{ gap: 1, alignItems: 'flex-start', minWidth: 0 }}>
        <KkTextField
          name="new-size"
          label={NEW_SIZE_LABEL}
          value={editor.sizeText}
          onChange={changeSize}
          maxLength={SIZE_MAX}
          sx={{ flex: 1 }}
        />
        <KkButton variant="outlined" disabled={!editor.canAddSize} onClick={editor.addSize}>
          {ADD_LABEL}
        </KkButton>
      </Stack>
    </Stack>
  );
};
