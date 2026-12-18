import { kkTokens } from '@furria/ui/tokens';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import ButtonBase from '@mui/material/ButtonBase';
import Typography from '@mui/material/Typography';
import type { FC } from 'react';
import { PIN_GOLD, PIN_UV } from '../../../../pin-palette';
import { useFilmAction } from '../logic/use-film-action';
import { PinPillGateLazy } from './PinPillGateLazy';

const RISE = 'clamp(0, (var(--pin-reveal, 0) - 4.2) / 0.6, 1)';
const QUIET_FILL =
  'color-mix(in srgb, var(--mui-palette-text-primary) 16%, var(--mui-palette-background-default))';
const QUIET =
  '[data-pin-mode="playing"] &, [data-pin-mode="seeking"][data-pin-action-live="false"] &, [data-pin-stop="gate"][data-pin-action-live="false"] &';
const RESTING = '[data-pin-stop="read"] &, [data-pin-mode="ended"] &';
const UV_GLOW = `color-mix(in srgb, ${PIN_UV} 70%, transparent)`;
const GOLD_GLOW = `color-mix(in srgb, ${PIN_GOLD} 45%, transparent)`;
const GOLD_GLOW_OFF = `color-mix(in srgb, ${PIN_GOLD} 0%, transparent)`;

export const PinActionPill: FC = () => {
  const { label, live, holding, onAct, pillRef } = useFilmAction();
  const unavailable = live ? undefined : true;

  return (
    <ButtonBase
      ref={pillRef}
      data-pin-pill="action"
      data-pin-holding={holding}
      disableRipple
      aria-disabled={unavailable}
      onClick={onAct}
      sx={(theme) => ({
        position: 'relative',
        minHeight: theme.spacing(8),
        [theme.breakpoints.up('md')]: { minHeight: theme.spacing(9) },
        width: '100%',
        gap: 0.5,
        px: 3,
        borderRadius: `${kkTokens.radius.pill}px`,
        bgcolor: 'text.primary',
        color: 'background.default',
        transition: 'transform 0.15s ease, box-shadow 0.3s ease',
        userSelect: 'none',
        WebkitUserSelect: 'none',
        WebkitTouchCallout: 'none',
        [QUIET]: {
          bgcolor: QUIET_FILL,
          color: 'text.secondary',
        },
        '&:active': { transform: 'scale(0.97)' },
        '&[data-pin-holding="true"]': {
          bgcolor: PIN_UV,
          color: 'common.white',
          transform: 'scale(0.97)',
          boxShadow: `0 0 ${theme.spacing(4)} ${theme.spacing(1)} ${UV_GLOW}`,
        },
        '&::after': {
          content: '""',
          position: 'absolute',
          left: theme.spacing(3),
          right: theme.spacing(3),
          bottom: theme.spacing(1),
          height: theme.spacing(0.25),
          bgcolor: 'currentColor',
          display: 'none',
          transformOrigin: 'left center',
          transform: 'scaleX(var(--pin-shot-p, 0))',
        },
        '[data-pin-mode="playing"] &::after': { display: 'block' },
        '@keyframes pin-pill-invite': {
          '0%, 100%': { boxShadow: `0 0 ${theme.spacing(1)} 0 ${GOLD_GLOW_OFF}` },
          '50%': { boxShadow: `0 0 ${theme.spacing(4)} ${theme.spacing(0.5)} ${GOLD_GLOW}` },
        },
        '[data-pin-mode="ready"] &': {
          opacity: RISE,
          transform: `translateY(calc((1 - ${RISE}) * ${theme.spacing(2)}))`,
          animation: 'pin-pill-invite 3.6s ease-in-out 5.2s infinite',
        },
        '@keyframes pin-pill-breathe': {
          from: { transform: 'scale(1)' },
          to: { transform: 'scale(1.03)' },
        },
        '@keyframes pin-pill-pulse': {
          '0%': { transform: 'scale(1)' },
          '35%': { transform: 'scale(1.06)' },
          '100%': { transform: 'scale(1)' },
        },
        [RESTING]: {
          animation: 'pin-pill-breathe 1.2s ease-in-out infinite alternate',
        },
        '[data-pin-stop="gate"] &': {
          touchAction: 'none',
          animation: 'pin-pill-pulse 0.9s ease-out 1',
        },
        '@media (prefers-reduced-motion: reduce)': {
          [RESTING]: { animation: 'none' },
          '[data-pin-mode="ready"] &': { animation: 'none' },
          '[data-pin-stop="gate"] &': { animation: 'none' },
        },
        '&:focus-visible': {
          outline: `${theme.spacing(0.375)} solid var(--mui-palette-common-white)`,
          outlineOffset: theme.spacing(0.5),
        },
      })}
    >
      <Typography variant="h3" component="span" sx={{ whiteSpace: 'nowrap', lineHeight: 1 }}>
        {label}
      </Typography>
      <ChevronRightIcon
        sx={{ display: 'none', '[data-pin-stop="read"] &': { display: 'block' } }}
      />
      <PinPillGateLazy />
    </ButtonBase>
  );
};
