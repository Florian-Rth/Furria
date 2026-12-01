import ButtonBase from '@mui/material/ButtonBase';
import type { FC } from 'react';
import { focusRing } from '../../../internal/focus-ring';
import { KkIcon } from '../../../KkIcon';
import { kkTokens } from '../../../tokens';

interface KkRehearsalEditorCloseProps {
  label: string;
  onPress: () => void;
}

export const KkRehearsalEditorClose: FC<KkRehearsalEditorCloseProps> = ({ label, onPress }) => (
  <ButtonBase
    aria-label={label}
    title={label}
    onClick={onPress}
    sx={(theme) => ({
      flexShrink: 0,
      width: kkTokens.tapTarget,
      height: kkTokens.tapTarget,
      borderRadius: `${kkTokens.radius.pill}px`,
      color: 'text.secondary',
      ...focusRing(theme),
    })}
  >
    <KkIcon name="close" size="small" />
  </ButtonBase>
);
