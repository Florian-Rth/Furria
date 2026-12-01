import ButtonBase from '@mui/material/ButtonBase';
import type { FC } from 'react';
import { KkIcon } from '../../../KkIcon';
import { editorTile } from '../editor-paint';

interface KkRehearsalEditorMoreProps {
  label: string;
  open: boolean;
  onPress: () => void;
}

export const KkRehearsalEditorMore: FC<KkRehearsalEditorMoreProps> = ({ label, open, onPress }) => (
  <ButtonBase
    aria-label={label}
    title={label}
    aria-haspopup="dialog"
    aria-expanded={open}
    onClick={onPress}
    sx={(theme) => ({
      ...editorTile(theme),
      flex: '0 0 auto',
      width: '3.5rem',
      '&[aria-expanded="true"]': {
        borderColor: (theme.vars ?? theme).palette.info.main,
        color: (theme.vars ?? theme).palette.info.main,
      },
    })}
  >
    <KkIcon name="actions" size="small" />
  </ButtonBase>
);
