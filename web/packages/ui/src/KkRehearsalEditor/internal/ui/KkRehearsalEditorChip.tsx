import ButtonBase from '@mui/material/ButtonBase';
import type { FC } from 'react';
import type { KkIconName } from '../../../KkIcon';
import { KkIcon } from '../../../KkIcon';
import { editorChip } from '../editor-paint';

interface KkRehearsalEditorChipProps {
  icon: KkIconName;
  text: string;
  pressed?: boolean;
  disabled?: boolean;
  onPress: () => void;
}

export const KkRehearsalEditorChip: FC<KkRehearsalEditorChipProps> = ({
  icon,
  text,
  pressed,
  disabled = false,
  onPress,
}) => (
  <ButtonBase
    aria-pressed={pressed}
    disabled={disabled}
    onClick={onPress}
    sx={[
      editorChip,
      (theme) => {
        const palette = (theme.vars ?? theme).palette;

        return {
          gap: 0.75,
          backgroundColor: palette.background.paper,
          '&[aria-pressed="true"]': {
            backgroundColor: palette.info.main,
            borderColor: palette.info.main,
            color: palette.info.contrastText,
          },
        };
      },
    ]}
  >
    <KkIcon name={icon} size="small" />
    {text}
  </ButtonBase>
);
