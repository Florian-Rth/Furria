import ButtonBase from '@mui/material/ButtonBase';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { FC } from 'react';
import { focusRing } from '../../../internal/focus-ring';
import { kkTokens } from '../../../tokens';
import type { KkRehearsalEditorTone } from '../editor-paint';
import { editorChip, toneInkOf } from '../editor-paint';

export interface KkRehearsalEditorVideoKey {
  text: string;
  label: string;
  onPress: () => void;
}

interface KkRehearsalEditorVideoProps {
  title: string;
  meta: string;
  tone: KkRehearsalEditorTone;
  show: KkRehearsalEditorVideoKey | null;
  check: KkRehearsalEditorVideoKey | null;
  remove: KkRehearsalEditorVideoKey | null;
  busy: boolean;
}

export const KkRehearsalEditorVideo: FC<KkRehearsalEditorVideoProps> = ({
  title,
  meta,
  tone,
  show,
  check,
  remove,
  busy,
}) => {
  const checkKey =
    check === null ? null : (
      <ButtonBase aria-label={check.label} disabled={busy} onClick={check.onPress} sx={editorChip}>
        {check.text}
      </ButtonBase>
    );
  const removeKey =
    remove === null ? null : (
      <ButtonBase
        aria-label={remove.label}
        disabled={busy}
        onClick={remove.onPress}
        sx={(theme) => ({ ...editorChip(theme), color: (theme.vars ?? theme).palette.error.main })}
      >
        {remove.text}
      </ButtonBase>
    );

  const textArea = show === null ? 'div' : ButtonBase;
  const showLabel = show?.label;
  const onShow = show?.onPress;

  return (
    <Stack
      component="li"
      direction="row"
      sx={{ alignItems: 'center', gap: 1, minHeight: '3.75rem', pl: 1.75, pr: 1 }}
    >
      <Stack
        component={textArea}
        aria-label={showLabel}
        onClick={onShow}
        sx={(theme) => ({
          flex: 1,
          minWidth: 0,
          alignItems: 'stretch',
          textAlign: 'left',
          minHeight: kkTokens.tapTarget,
          justifyContent: 'center',
          borderRadius: `${kkTokens.radius.base}px`,
          color: 'inherit',
          ...focusRing(theme),
        })}
      >
        <Typography component="span" variant="subtitle2" noWrap sx={{ fontWeight: 800 }}>
          {title}
        </Typography>
        <Typography
          component="span"
          variant="caption"
          noWrap
          data-tone={tone}
          sx={(theme) => ({
            fontVariantNumeric: 'tabular-nums',
            '&:not([data-tone="quiet"])': { fontWeight: 800 },
            ...toneInkOf(theme, tone),
          })}
        >
          {meta}
        </Typography>
      </Stack>
      {checkKey}
      {removeKey}
    </Stack>
  );
};
