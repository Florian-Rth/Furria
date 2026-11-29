import Box from '@mui/material/Box';
import type { ChangeEvent, FC } from 'react';

interface KkRehearsalEditorFilePickProps {
  label: string;
  accept: string;
  multiple: boolean;
  inputRef: (node: HTMLInputElement | null) => void;
  onChosen: (event: ChangeEvent<HTMLInputElement>) => void;
}

export const KkRehearsalEditorFilePick: FC<KkRehearsalEditorFilePickProps> = ({
  label,
  accept,
  multiple,
  inputRef,
  onChosen,
}) => (
  <Box
    component="input"
    type="file"
    aria-label={label}
    accept={accept}
    multiple={multiple}
    ref={inputRef}
    onChange={onChosen}
    hidden
  />
);
