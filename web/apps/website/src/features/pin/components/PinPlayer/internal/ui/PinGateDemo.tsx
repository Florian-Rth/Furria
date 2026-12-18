import Box from '@mui/material/Box';
import type { FC } from 'react';
import { useFilmPlayer } from '../logic/film-player-context';

const TIP_FILL = 'color-mix(in srgb, var(--mui-palette-common-black) 58%, transparent)';
const TIP_RIM = 'var(--mui-palette-common-white)';
const SHADOW_INK = 'color-mix(in srgb, var(--mui-palette-common-black) 55%, transparent)';
const RIPPLE = 'color-mix(in srgb, var(--mui-palette-common-white) 85%, transparent)';

export const PinGateDemo: FC = () => {
  const { snapshot } = useFilmPlayer();
  const shown = snapshot.demo > 0 && snapshot.gate !== null ? 'block' : 'none';

  return (
    <Box
      key={snapshot.demo}
      aria-hidden
      sx={(theme) => ({
        display: shown,
        position: 'absolute',
        left: '88%',
        top: '50%',
        width: theme.spacing(6),
        height: theme.spacing(6),
        borderRadius: '50%',
        bgcolor: TIP_FILL,
        border: `${theme.spacing(0.375)} solid ${TIP_RIM}`,
        boxShadow: `0 ${theme.spacing(0.75)} ${theme.spacing(2)} ${SHADOW_INK}`,
        pointerEvents: 'none',
        opacity: 0,
        transform: 'translate(-50%, -50%)',
        '&::after': {
          content: '""',
          position: 'absolute',
          inset: `calc(-1 * ${theme.spacing(0.375)})`,
          borderRadius: '50%',
          border: `${theme.spacing(0.375)} solid ${RIPPLE}`,
          opacity: 0,
        },
        '@keyframes pin-demo-press': {
          '0%': { opacity: 0, transform: 'translate(-50%, -120%) scale(1.15)' },
          '14%': { opacity: 1, transform: 'translate(-50%, -50%) scale(1)' },
          '24%': { opacity: 1, transform: 'translate(-50%, -50%) scale(0.86)' },
          '80%': { opacity: 1, transform: 'translate(-50%, -50%) scale(0.86)' },
          '90%': { opacity: 1, transform: 'translate(-50%, -50%) scale(1)' },
          '100%': { opacity: 0, transform: 'translate(-50%, -120%) scale(1.1)' },
        },
        '@keyframes pin-demo-tap': {
          '0%': { opacity: 0, transform: 'translate(-50%, -120%) scale(1.15)' },
          '30%': { opacity: 1, transform: 'translate(-50%, -50%) scale(1)' },
          '42%': { opacity: 1, transform: 'translate(-50%, -50%) scale(0.84)' },
          '56%': { opacity: 1, transform: 'translate(-50%, -50%) scale(1)' },
          '100%': { opacity: 0, transform: 'translate(-50%, -120%) scale(1.1)' },
        },
        '@keyframes pin-demo-ripple-hold': {
          '0%, 22%': { opacity: 0, transform: 'scale(1)' },
          '30%': { opacity: 1, transform: 'scale(1)' },
          '60%': { opacity: 0, transform: 'scale(2.4)' },
          '100%': { opacity: 0, transform: 'scale(2.4)' },
        },
        '@keyframes pin-demo-ripple-tap': {
          '0%, 40%': { opacity: 0, transform: 'scale(1)' },
          '46%': { opacity: 1, transform: 'scale(1)' },
          '80%': { opacity: 0, transform: 'scale(2.4)' },
          '100%': { opacity: 0, transform: 'scale(2.4)' },
        },
        '@keyframes pin-demo-static': {
          '0%, 100%': { opacity: 0 },
          '15%, 85%': { opacity: 1 },
        },
        '[data-pin-gate="hold"] &': {
          animation: 'pin-demo-press 2.6s ease-in-out 1 both',
          '&::after': { animation: 'pin-demo-ripple-hold 2.6s ease-out 1 both' },
        },
        '[data-pin-gate="tap"] &': {
          animation: 'pin-demo-tap 1.6s ease-in-out 1 both',
          '&::after': { animation: 'pin-demo-ripple-tap 1.6s ease-out 1 both' },
        },
        '@media (prefers-reduced-motion: reduce)': {
          '[data-pin-gate] &': {
            animation: 'pin-demo-static 2s linear 1 both',
            '&::after': { animation: 'none' },
          },
        },
      })}
    />
  );
};
