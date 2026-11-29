import ButtonBase from '@mui/material/ButtonBase';
import type { CSSObject } from '@mui/material/styles';
import type { FC } from 'react';
import { focusRing } from '../../../internal/focus-ring';
import { tapArea } from '../../../internal/tap-area';
import { KkIcon } from '../../../KkIcon';
import { kkTokens } from '../../../tokens';

const DISC_SIZE = 4.5;

const ON_PAINT: CSSObject = {
  borderColor: 'info.main',
  backgroundColor: 'info.main',
  color: 'info.contrastText',
};

const OFF_PAINT: CSSObject = {
  borderColor: 'divider',
  backgroundColor: 'transparent',
  color: 'text.secondary',
};

interface KkRehearsalSettingsEditProps {
  on: boolean;
  label: string;
  disabled: boolean;
  onToggle: () => void;
}

export const KkRehearsalSettingsEdit: FC<KkRehearsalSettingsEditProps> = ({
  on,
  label,
  disabled,
  onToggle,
}) => {
  const paint = on ? ON_PAINT : OFF_PAINT;

  return (
    <ButtonBase
      aria-label={label}
      aria-pressed={on}
      disabled={disabled}
      onClick={onToggle}
      sx={(theme) => ({
        ...tapArea(),
        ...focusRing(theme),
        ...paint,
        flexShrink: 0,
        width: theme.spacing(DISC_SIZE),
        height: theme.spacing(DISC_SIZE),
        borderRadius: '50%',
        borderWidth: kkTokens.line.hair,
        borderStyle: 'solid',
        transition: kkTokens.motion.toggle,
        '&.Mui-disabled': { opacity: kkTokens.opacity.dimmed },
      })}
    >
      <KkIcon name="edit" size="small" />
    </ButtonBase>
  );
};
