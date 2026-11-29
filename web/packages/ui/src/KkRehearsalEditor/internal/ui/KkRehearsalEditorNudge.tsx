import ButtonBase from '@mui/material/ButtonBase';
import type { FC } from 'react';
import { editorChip } from '../editor-paint';

interface KkRehearsalEditorNudgeProps {
  text: string;
  label: string;
  disabled: boolean;
  onPress: () => void;
}

export const KkRehearsalEditorNudge: FC<KkRehearsalEditorNudgeProps> = ({
  text,
  label,
  disabled,
  onPress,
}) => (
  <ButtonBase aria-label={label} disabled={disabled} onClick={onPress} sx={editorChip}>
    {text}
  </ButtonBase>
);
