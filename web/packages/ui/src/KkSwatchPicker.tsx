import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Stack from '@mui/material/Stack';
import type { CSSObject, Theme } from '@mui/material/styles';
import type { FC, KeyboardEvent, MouseEvent } from 'react';
import { COLOUR_DOT_EDGE, colourDotPaint } from './internal/colour-dot-paint';
import { focusRing } from './internal/focus-ring';
import { nextRovingId } from './internal/roving-focus';
import type { KkSx } from './kk-sx';
import { kkTokens } from './tokens';

const SWATCH_ATTRIBUTE = 'kkSwatch';
const SWATCH_SELECTOR = 'data-kk-swatch';
const RING_GAP = 2;

export interface KkSwatch {
  id: string;
  label: string;
  colour: string;
}

const swatchButtonPaint = (theme: Theme): CSSObject => ({
  width: kkTokens.tapTarget,
  height: kkTokens.tapTarget,
  borderRadius: '50%',
  ...focusRing(theme),
  '&[aria-checked="true"] [data-kk-swatch-dot]': {
    boxShadow: `0 0 0 ${RING_GAP}px ${(theme.vars ?? theme).palette.background.paper}, 0 0 0 ${RING_GAP + kkTokens.line.section}px ${(theme.vars ?? theme).palette.primary.main}`,
  },
});

const dotPaint =
  (colour: string): KkSx =>
  (theme) => ({
    width: '2rem',
    height: '2rem',
    ...colourDotPaint(theme, colour, COLOUR_DOT_EDGE),
  });

interface KkSwatchPickerProps {
  label: string;
  swatches: readonly KkSwatch[];
  value: string | null;
  onChange: (id: string) => void;
  sx?: KkSx;
}

export const KkSwatchPicker: FC<KkSwatchPickerProps> = ({
  label,
  swatches,
  value,
  onChange,
  sx,
}) => {
  const choose = (event: MouseEvent<HTMLButtonElement>): void => {
    const id = event.currentTarget.dataset[SWATCH_ATTRIBUTE];

    if (id !== undefined) {
      onChange(id);
    }
  };
  const ids = swatches.map((swatch) => swatch.id);
  const focusable = value !== null && ids.includes(value) ? value : ids[0];
  const move = (event: KeyboardEvent<HTMLDivElement>): void => {
    const target = nextRovingId(ids, value ?? undefined, event.key);

    if (target === null) {
      return;
    }
    event.preventDefault();
    onChange(target);
    event.currentTarget
      .querySelector<HTMLButtonElement>(`[${SWATCH_SELECTOR}="${CSS.escape(target)}"]`)
      ?.focus();
  };
  const buttons = swatches.map((swatch) => (
    <ButtonBase
      key={swatch.id}
      role="radio"
      aria-checked={swatch.id === value}
      aria-label={swatch.label}
      tabIndex={swatch.id === focusable ? 0 : -1}
      data-kk-swatch={swatch.id}
      onClick={choose}
      sx={swatchButtonPaint}
    >
      <Box component="span" data-kk-swatch-dot sx={dotPaint(swatch.colour)} />
    </ButtonBase>
  ));

  return (
    <Stack
      direction="row"
      role="radiogroup"
      aria-label={label}
      onKeyDown={move}
      sx={[{ flexWrap: 'wrap', gap: 0.5, minWidth: 0 }, ...(Array.isArray(sx) ? sx : [sx])]}
    >
      {buttons}
    </Stack>
  );
};
