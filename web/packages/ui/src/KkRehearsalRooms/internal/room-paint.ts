import type { CSSObject, Theme } from '@mui/material/styles';
import { keyframes } from '@mui/material/styles';
import { focusRing } from '../../internal/focus-ring';
import { redInk } from '../../internal/red-ink';
import { kkTokens } from '../../tokens';

const RISE_MS = 600;
const REDUCED_MOTION = '@media (prefers-reduced-motion: reduce)';

export const ROOM_EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
export const ROOM_ROW_ATTRIBUTE = 'data-kk-rehearsal-room';
export const ROOM_NAME_ATTRIBUTE = 'data-kk-rehearsal-room-name';
export const ROOM_CHEVRON_ATTRIBUTE = 'data-kk-rehearsal-room-chevron';
export const LATE_RISE_MS = 80;

const rise = keyframes`
  from { opacity: 0; transform: translateY(12px); }
  to { opacity: 1; transform: none; }
`;

export const roomRise = (delayMs: number): CSSObject => ({
  animation: `${rise} ${RISE_MS}ms ${ROOM_EASE} ${delayMs}ms both`,
  [REDUCED_MOTION]: { animation: 'none' },
});

export const withoutMotion: CSSObject = { [REDUCED_MOTION]: { animation: 'none' } };

export const dividedTop: CSSObject = {
  borderTopWidth: kkTokens.line.hair,
  borderTopStyle: 'solid',
  borderColor: 'divider',
};

const reachLayout: CSSObject = {
  position: 'relative',
  isolation: 'isolate',
  flexGrow: 1,
  minWidth: 0,
  alignItems: 'center',
  gap: 1.5,
  m: 0,
  py: 1.5,
  pl: 1.75,
  pr: 0.5,
  color: 'inherit',
  textAlign: 'left',
  textDecoration: 'none',
};

export const inertReach: CSSObject = reachLayout;

export const roomReach = (theme: Theme): CSSObject => ({
  ...reachLayout,
  cursor: 'pointer',
  ...focusRing(theme),
  '@media (hover: hover)': {
    '&:hover': {
      [`& [${ROOM_NAME_ATTRIBUTE}]`]: redInk(theme),
      [`& [${ROOM_CHEVRON_ATTRIBUTE}]`]: { color: 'text.primary' },
    },
  },
});
