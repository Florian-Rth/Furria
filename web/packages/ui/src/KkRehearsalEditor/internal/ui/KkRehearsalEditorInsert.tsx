import ButtonBase from '@mui/material/ButtonBase';
import Typography from '@mui/material/Typography';
import type { FC } from 'react';
import { focusRing } from '../../../internal/focus-ring';
import { KkIcon } from '../../../KkIcon';
import { kkTokens } from '../../../tokens';

interface KkRehearsalEditorInsertProps {
  text: string;
  label: string;
  disabled: boolean;
  onPress: () => void;
}

export const KkRehearsalEditorInsert: FC<KkRehearsalEditorInsertProps> = ({
  text,
  label,
  disabled,
  onPress,
}) => (
  <li>
    <ButtonBase
      aria-label={label}
      disabled={disabled}
      onClick={onPress}
      sx={(theme) => ({
        width: '100%',
        minHeight: kkTokens.tapTarget,
        justifyContent: 'flex-start',
        gap: 1,
        pl: 1.75,
        color: 'text.secondary',
        '&.Mui-disabled': { opacity: kkTokens.opacity.dimmed },
        ...focusRing(theme),
      })}
    >
      <KkIcon name="add" size="small" />
      <Typography component="span" variant="caption" sx={{ fontWeight: 800, color: 'inherit' }}>
        {text}
      </Typography>
    </ButtonBase>
  </li>
);
