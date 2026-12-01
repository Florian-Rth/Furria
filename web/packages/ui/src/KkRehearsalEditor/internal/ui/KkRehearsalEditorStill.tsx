import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Typography from '@mui/material/Typography';
import type { FC, ReactNode } from 'react';
import { blueInkOf } from '../../../internal/blue-ink';
import { kkTokens } from '../../../tokens';
import { editorTile } from '../editor-paint';

const revealCurrent = (node: HTMLButtonElement | null): void => {
  node?.scrollIntoView({ block: 'nearest', inline: 'center' });
};

export type KkRehearsalEditorStillState = 'current' | 'suggested' | 'plain';

interface KkRehearsalEditorStillProps {
  label: string;
  text: string;
  figure: ReactNode;
  state: KkRehearsalEditorStillState;
  onPress: () => void;
}

export const KkRehearsalEditorStill: FC<KkRehearsalEditorStillProps> = ({
  label,
  text,
  figure,
  state,
  onPress,
}) => {
  const isCurrent = state === 'current';
  const current = isCurrent ? 'true' : undefined;
  const reveal = isCurrent ? revealCurrent : undefined;

  return (
    <ButtonBase
      ref={reveal}
      aria-label={label}
      aria-current={current}
      data-state={state}
      onClick={onPress}
      sx={(theme) => ({
        ...editorTile(theme),
        flexShrink: 0,
        width: theme.spacing(8.5),
        flexDirection: 'column',
        alignItems: 'stretch',
        gap: 0.25,
        p: 0.5,
        scrollSnapAlign: 'center',
        '&[data-state="current"]': {
          ...blueInkOf(theme),
          borderColor: 'currentColor',
          boxShadow: `inset 0 0 0 ${kkTokens.line.hair}px currentColor`,
        },
        '&[data-state="suggested"]': { borderColor: (theme.vars ?? theme).palette.text.primary },
      })}
    >
      <Box
        sx={(theme) => ({
          display: 'grid',
          placeItems: 'center',
          minHeight: theme.spacing(4.5),
          py: 0.25,
          borderRadius: `${kkTokens.radius.base / 2}px`,
          backgroundColor: (theme.vars ?? theme).palette.background.default,
        })}
      >
        {figure}
      </Box>
      <Typography
        component="span"
        variant="caption"
        noWrap
        sx={{ fontWeight: 800, color: 'inherit', textAlign: 'center' }}
      >
        {text}
      </Typography>
    </ButtonBase>
  );
};
