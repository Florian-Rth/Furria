import ButtonBase from '@mui/material/ButtonBase';
import Typography from '@mui/material/Typography';
import type { FC } from 'react';
import type { KkIconName } from '../../../KkIcon';
import { KkIcon } from '../../../KkIcon';
import { editorMainTile } from '../editor-paint';

interface KkRehearsalEditorGoProps {
  text: string;
  icon?: KkIconName | null;
  disabled?: boolean;
  onPress: () => void;
}

const WIDE_GROWTH = 2.3;

export const KkRehearsalEditorGo: FC<KkRehearsalEditorGoProps> = ({
  text,
  icon = null,
  disabled = false,
  onPress,
}) => {
  const mark = icon === null ? null : <KkIcon name={icon} size="small" />;

  return (
    <ButtonBase
      disabled={disabled}
      onClick={onPress}
      sx={(theme) => ({ ...editorMainTile(theme), flex: WIDE_GROWTH, gap: 1, px: 1 })}
    >
      {mark}
      <Typography
        component="span"
        variant="subtitle2"
        noWrap
        sx={{ maxWidth: '100%', fontWeight: 800, color: 'inherit' }}
      >
        {text}
      </Typography>
    </ButtonBase>
  );
};
