import ButtonBase from '@mui/material/ButtonBase';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { FC } from 'react';
import { focusRing } from '../../../internal/focus-ring';
import type { KkIconName } from '../../../KkIcon';
import { KkIcon } from '../../../KkIcon';
import { kkTokens } from '../../../tokens';

interface KkRehearsalEditorUndoProps {
  text: string;
  fact: string | null;
  actionText: string;
  actionIcon: KkIconName;
  busy: boolean;
  onUndo: () => void;
}

export const KkRehearsalEditorUndo: FC<KkRehearsalEditorUndoProps> = ({
  text,
  fact,
  actionText,
  actionIcon,
  busy,
  onUndo,
}) => {
  const factLine =
    fact === null ? null : (
      <Typography
        component="span"
        variant="caption"
        noWrap
        sx={{
          display: 'block',
          fontWeight: 700,
          color: 'inherit',
          opacity: kkTokens.opacity.onAccentMuted,
        }}
      >
        {fact}
      </Typography>
    );

  return (
    <Stack
      direction="row"
      sx={(theme) => {
        const palette = (theme.vars ?? theme).palette;

        return {
          flex: 1,
          minWidth: 0,
          alignItems: 'center',
          gap: 1,
          pl: 1.5,
          pr: 0.5,
          py: 0.5,
          borderRadius: `${kkTokens.radius.base}px`,
          backgroundColor: palette.text.primary,
          color: palette.background.paper,
          boxShadow: kkTokens.shadow.floating,
        };
      }}
    >
      <Stack sx={{ flex: 1, minWidth: 0 }}>
        <Typography
          component="span"
          variant="caption"
          sx={{ fontWeight: 800, lineHeight: 1.2, color: 'inherit', textWrap: 'balance' }}
        >
          {text}
        </Typography>
        {factLine}
      </Stack>
      <ButtonBase
        disabled={busy}
        onClick={onUndo}
        sx={(theme) => ({
          flexShrink: 0,
          gap: 0.5,
          height: kkTokens.tapTarget,
          px: 1.25,
          borderRadius: `${kkTokens.radius.pill}px`,
          ...theme.typography.caption,
          fontWeight: 800,
          color: 'inherit',
          '&.Mui-disabled': { opacity: kkTokens.opacity.dimmed },
          ...focusRing(theme),
        })}
      >
        <KkIcon name={actionIcon} size="small" />
        {actionText}
      </ButtonBase>
    </Stack>
  );
};
