import type { CSSObject, Theme } from '@mui/material/styles';
import { keyframes } from '@mui/material/styles';
import { inkWash } from '../../internal/ink-wash';
import { applyScheme, schemeFill } from '../../internal/scheme-paint';
import { kkTokens } from '../../tokens';

export type KkLiveFollowStopKind = 'done' | 'stage' | 'coming';
export type KkLiveFollowRail = 'none' | 'rail' | 'flow';
export type KkLiveFollowTone = 'ink' | 'accent';
export type KkLiveFollowBadgeMode = 'live' | 'trial' | 'quiet';
export type KkLiveFollowDockTone = 'plain' | 'call' | 'quiet';

export const RAIL_CENTER = '3.5rem';
export const TEXT_INSET = '5.25rem';
export const NUMBER_INSET = '0.5rem';
export const NUMBER_WIDTH = '1.625rem';
const RAIL_WIDTH = '0.25rem';
const FLOW_DASH = 9;
const FLOW_PERIOD = 15;

const RAIL_LIGHT = '16%';
const RAIL_DARK = '18%';
const BAND_LIGHT = '6%';
const BAND_DARK = '8%';

const flowRun = keyframes`
  to { background-position: 0 -${FLOW_PERIOD}px; }
`;

export const haloRun = keyframes`
  0% { transform: scale(1); opacity: 0.55; }
  70%, 100% { transform: scale(2.1); opacity: 0; }
`;

export const accentOf = (theme: Theme): string => (theme.vars ?? theme).palette.primary.main;

export const railFill = (theme: Theme): CSSObject =>
  applyScheme(theme, schemeFill(inkWash(theme, RAIL_LIGHT), inkWash(theme, RAIL_DARK)));

export const railRingOf = (theme: Theme, tone: 'rail' | 'flow', width: string): string =>
  tone === 'flow'
    ? `inset 0 0 0 ${width} ${accentOf(theme)}`
    : `inset 0 0 0 ${width} ${inkWash(theme, RAIL_DARK)}`;

export const bandFill = (theme: Theme, tone: KkLiveFollowTone): CSSObject =>
  tone === 'accent'
    ? {
        backgroundColor: `color-mix(in srgb, ${accentOf(theme)} 12%, transparent)`,
        borderTop: `${kkTokens.line.section}px solid ${accentOf(theme)}`,
      }
    : {
        ...applyScheme(theme, schemeFill(inkWash(theme, BAND_LIGHT), inkWash(theme, BAND_DARK))),
        borderTop: `${kkTokens.line.section}px solid ${(theme.vars ?? theme).palette.text.primary}`,
      };

const segmentPaintOf =
  (rail: KkLiveFollowRail, half: 'above' | 'below') =>
  (theme: Theme): CSSObject => {
    const place: CSSObject = {
      position: 'absolute',
      left: `calc(${RAIL_CENTER} - ${RAIL_WIDTH} / 2)`,
      width: RAIL_WIDTH,
      top: half === 'above' ? 0 : '50%',
      bottom: half === 'above' ? '50%' : 0,
    };

    if (rail === 'flow') {
      return {
        ...place,
        backgroundImage: `repeating-linear-gradient(to top, ${accentOf(theme)} 0 ${FLOW_DASH}px, transparent ${FLOW_DASH}px ${FLOW_PERIOD}px)`,
        backgroundSize: `100% ${FLOW_PERIOD}px`,
        animation: `${flowRun} 1.1s linear infinite`,
        '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
      };
    }

    return { ...place, ...railFill(theme) };
  };

export const railSegmentOf = segmentPaintOf;
