import ButtonBase from '@mui/material/ButtonBase';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { FC } from 'react';
import { editorChip } from '../editor-paint';

export interface KkRehearsalEditorLooseKey {
  text: string;
  label: string;
  onPress: () => void;
}

interface KkRehearsalEditorLooseProps {
  title: string;
  meta: string | null;
  bringBack: KkRehearsalEditorLooseKey | null;
  remove: KkRehearsalEditorLooseKey;
  busy: boolean;
}

export const KkRehearsalEditorLoose: FC<KkRehearsalEditorLooseProps> = ({
  title,
  meta,
  bringBack,
  remove,
  busy,
}) => {
  const fact =
    meta === null ? null : (
      <Typography component="span" variant="caption" noWrap sx={{ color: 'text.secondary' }}>
        {meta}
      </Typography>
    );
  const back =
    bringBack === null ? null : (
      <ButtonBase
        aria-label={bringBack.label}
        disabled={busy}
        onClick={bringBack.onPress}
        sx={editorChip}
      >
        {bringBack.text}
      </ButtonBase>
    );

  return (
    <Stack
      component="li"
      direction="row"
      sx={{ alignItems: 'center', gap: 1, minHeight: '3.75rem', pl: 1.75, pr: 1 }}
    >
      <Stack sx={{ flex: 1, minWidth: 0 }}>
        <Typography component="span" variant="subtitle2" noWrap sx={{ fontWeight: 800 }}>
          {title}
        </Typography>
        {fact}
      </Stack>
      {back}
      <ButtonBase
        aria-label={remove.label}
        disabled={busy}
        onClick={remove.onPress}
        sx={(theme) => ({ ...editorChip(theme), color: (theme.vars ?? theme).palette.error.main })}
      >
        {remove.text}
      </ButtonBase>
    </Stack>
  );
};
