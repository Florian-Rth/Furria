import ButtonBase from '@mui/material/ButtonBase';
import Stack from '@mui/material/Stack';
import type { CSSObject, Theme } from '@mui/material/styles';
import type { FC, KeyboardEvent, MouseEvent } from 'react';
import { focusRing } from './internal/focus-ring';
import { inkWashSurface } from './internal/ink-wash';
import { nextRovingId } from './internal/roving-focus';
import type { KkSx } from './kk-sx';
import { kkTokens } from './tokens';

const SIZE_ATTRIBUTE = 'kkSize';
const SIZE_SELECTOR = 'data-kk-size';

export interface KkSizeOption {
  id: string;
  label: string;
  muted?: boolean;
}

const sizePaint = (theme: Theme): CSSObject => ({
  minWidth: '3.5rem',
  height: kkTokens.tapTarget,
  px: 1.5,
  borderRadius: `${kkTokens.radius.base * 0.75}px`,
  borderWidth: kkTokens.line.hair,
  borderStyle: 'solid',
  borderColor: 'divider',
  typography: 'body2',
  fontWeight: 800,
  color: 'text.primary',
  backgroundColor: 'background.paper',
  ...focusRing(theme),
  '&[data-kk-size-muted="true"]': { color: 'text.secondary', borderStyle: 'dashed' },
  '&[aria-checked="true"]': {
    color: 'background.paper',
    backgroundColor: 'text.primary',
    borderColor: 'text.primary',
    borderStyle: 'solid',
  },
  '@media (hover: hover)': {
    '&:hover:not([aria-checked="true"])': inkWashSurface(theme, '6%', '10%'),
  },
});

const accessibleNameOf = (size: KkSizeOption, mutedLabel: string): string =>
  size.muted === true ? `${size.label}, ${mutedLabel}` : size.label;

interface KkSizePickerProps {
  label: string;
  sizes: readonly KkSizeOption[];
  mutedLabel: string;
  value: string | null;
  onChange: (id: string) => void;
  sx?: KkSx;
}

export const KkSizePicker: FC<KkSizePickerProps> = ({
  label,
  sizes,
  mutedLabel,
  value,
  onChange,
  sx,
}) => {
  const ids = sizes.map((size) => size.id);
  const focusable = value !== null && ids.includes(value) ? value : ids[0];
  const choose = (event: MouseEvent<HTMLButtonElement>): void => {
    const id = event.currentTarget.dataset[SIZE_ATTRIBUTE];

    if (id !== undefined) {
      onChange(id);
    }
  };
  const move = (event: KeyboardEvent<HTMLDivElement>): void => {
    const target = nextRovingId(ids, value ?? undefined, event.key);

    if (target === null) {
      return;
    }
    event.preventDefault();
    onChange(target);
    event.currentTarget
      .querySelector<HTMLButtonElement>(`[${SIZE_SELECTOR}="${CSS.escape(target)}"]`)
      ?.focus();
  };
  const buttons = sizes.map((size) => (
    <ButtonBase
      key={size.id}
      role="radio"
      aria-checked={size.id === value}
      aria-label={accessibleNameOf(size, mutedLabel)}
      tabIndex={size.id === focusable ? 0 : -1}
      data-kk-size={size.id}
      data-kk-size-muted={size.muted === true}
      onClick={choose}
      sx={sizePaint}
    >
      {size.label}
    </ButtonBase>
  ));

  return (
    <Stack
      direction="row"
      role="radiogroup"
      aria-label={label}
      onKeyDown={move}
      sx={[{ flexWrap: 'wrap', gap: 1, minWidth: 0 }, ...(Array.isArray(sx) ? sx : [sx])]}
    >
      {buttons}
    </Stack>
  );
};
