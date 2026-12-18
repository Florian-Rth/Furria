import type { CSSObject, Theme } from '@mui/material/styles';
import type { PinWindow } from './pin-content';

const MAX_FADE = 0.04;
export const EXIT_SHARE = 0.5;
const CUE_FADE_SECONDS = 0.6;
const WIPE_SOFTNESS = '30%';

export const fadeOf = (window: PinWindow, fade?: number): number =>
  fade ?? Math.min(MAX_FADE, (window[1] - window[0]) / 4);

const entryTerm = (cue: number | undefined): string =>
  cue === undefined
    ? 'clamp(0, (var(--beat-p) - var(--beat-in)) / var(--beat-fade), 1)'
    : `clamp(0, (var(--pin-reveal) - ${cue}) / ${CUE_FADE_SECONDS}, 1)`;

const wipeOf = (): string =>
  `linear-gradient(180deg, #000 calc(var(--beat-e) * (100% + ${WIPE_SOFTNESS}) - ${WIPE_SOFTNESS}), transparent calc(var(--beat-e) * (100% + ${WIPE_SOFTNESS})))`;

export const beatRevealSx =
  (window: PinWindow, fade: number, cue?: number): ((theme: Theme) => CSSObject) =>
  (theme) => ({
    '--beat-in': String(window[0]),
    '--beat-out': String(window[1]),
    '--beat-fade': String(fade),
    '--beat-exit': String(fade * EXIT_SHARE),
    '--beat-e': entryTerm(cue),
    '--beat-x': 'clamp(0, (var(--beat-out) - var(--beat-p)) / var(--beat-exit), 1)',
    opacity: 'min(var(--beat-e), var(--beat-x))',
    maskImage: wipeOf(),
    WebkitMaskImage: wipeOf(),
    transform: `translateY(calc((1 - var(--beat-e)) * ${theme.spacing(1)}))`,
  });
