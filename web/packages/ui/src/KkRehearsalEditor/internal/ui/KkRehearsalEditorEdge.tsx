import ButtonBase from '@mui/material/ButtonBase';
import type { FC } from 'react';
import { blueInkOf } from '../../../internal/blue-ink';
import { editorChip } from '../editor-paint';

interface KkRehearsalEditorEdgeProps {
  text: string;
  label: string;
  onPress: () => void;
}

export const KkRehearsalEditorEdge: FC<KkRehearsalEditorEdgeProps> = ({ text, label, onPress }) => (
  <ButtonBase
    aria-label={label}
    onClick={onPress}
    sx={[
      editorChip,
      (theme) => ({ minWidth: theme.spacing(9), ...blueInkOf(theme), borderColor: 'currentColor' }),
    ]}
  >
    {text}
  </ButtonBase>
);
