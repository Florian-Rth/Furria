import ButtonBase from '@mui/material/ButtonBase';
import Typography from '@mui/material/Typography';
import type { FC } from 'react';
import { focusRing } from '../../../internal/focus-ring';
import type { KkIconName } from '../../../KkIcon';
import { KkIcon } from '../../../KkIcon';
import { kkTokens } from '../../../tokens';

export type KkRehearsalEditorEmphasis = 'plain' | 'main';

interface KkRehearsalEditorTileProps {
  icon: KkIconName;
  text: string;
  emphasis?: KkRehearsalEditorEmphasis;
  disabled?: boolean;
  onPress: () => void;
}

export const KkRehearsalEditorTile: FC<KkRehearsalEditorTileProps> = ({
  icon,
  text,
  emphasis = 'plain',
  disabled = false,
  onPress,
}) => (
  <ButtonBase
    disabled={disabled}
    onClick={onPress}
    data-emphasis={emphasis}
    sx={(theme) => {
      const palette = (theme.vars ?? theme).palette;

      return {
        flex: 1,
        minWidth: 0,
        flexDirection: 'column',
        gap: 0.5,
        px: 0.5,
        borderRadius: `${kkTokens.radius.base}px`,
        borderWidth: kkTokens.line.hair,
        borderStyle: 'solid',
        borderColor: palette.divider,
        backgroundColor: palette.background.paper,
        color: palette.text.primary,
        transition: kkTokens.motion.press,
        '&:active': { transform: 'scale(0.97)' },
        '&[data-emphasis="main"]': {
          backgroundColor: palette.text.primary,
          borderColor: palette.text.primary,
          color: palette.background.paper,
        },
        '&.Mui-disabled': { opacity: kkTokens.opacity.dimmed },
        ...focusRing(theme),
      };
    }}
  >
    <KkIcon name={icon} size="small" />
    <Typography
      component="span"
      variant="caption"
      noWrap
      sx={{ maxWidth: '100%', fontWeight: 800, color: 'inherit' }}
    >
      {text}
    </Typography>
  </ButtonBase>
);
