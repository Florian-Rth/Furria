import ButtonBase from '@mui/material/ButtonBase';
import type { FC } from 'react';
import { KkIcon } from '../../../KkIcon';
import { editorChip } from '../editor-paint';

export type KkRehearsalEditorLeaveKind = 'done' | 'cancel';

interface KkRehearsalEditorLeaveProps {
  text: string;
  label: string;
  kind: KkRehearsalEditorLeaveKind;
  onPress: () => void;
}

export const KkRehearsalEditorLeave: FC<KkRehearsalEditorLeaveProps> = ({
  text,
  label,
  kind,
  onPress,
}) => {
  const icon = kind === 'done' ? <KkIcon name="check" size="small" /> : null;

  return (
    <ButtonBase
      title={label}
      onClick={onPress}
      data-kind={kind}
      sx={(theme) => {
        const palette = (theme.vars ?? theme).palette;

        return {
          ...editorChip(theme),
          gap: 0.5,
          paddingInline: theme.spacing(1.5),
          backgroundColor: palette.background.paper,
          '&[data-kind="cancel"]': { color: palette.text.secondary },
        };
      }}
    >
      {icon}
      {text}
    </ButtonBase>
  );
};
