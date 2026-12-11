import Box from '@mui/material/Box';
import type { CSSObject, Theme } from '@mui/material/styles';
import type { FC } from 'react';
import type { KkLiveFollowStopKind } from '../live-follow-paint';
import { accentOf, haloRun, RAIL_CENTER, railRingOf } from '../live-follow-paint';

export type LiveFollowNodeLook = KkLiveFollowStopKind | 'target';

const SIZES: Record<LiveFollowNodeLook, string> = {
  done: '0.625rem',
  coming: '0.875rem',
  target: '1.875rem',
  stage: '1.75rem',
};

const placeOf = (look: LiveFollowNodeLook): CSSObject => ({
  position: 'absolute',
  left: `calc(${RAIL_CENTER} - ${SIZES[look]} / 2)`,
  top: `calc(50% - ${SIZES[look]} / 2)`,
  width: SIZES[look],
  height: SIZES[look],
  borderRadius: '50%',
  display: 'grid',
  placeItems: 'center',
});

const groundOf = (theme: Theme): string => (theme.vars ?? theme).palette.background.default;
const inkOf = (theme: Theme): string => (theme.vars ?? theme).palette.text.primary;

const nodePaintOf =
  (look: LiveFollowNodeLook, own: boolean, inFlow: boolean) =>
  (theme: Theme): CSSObject => {
    const place = placeOf(look);
    const ground = groundOf(theme);
    const strong = own ? accentOf(theme) : inkOf(theme);

    switch (look) {
      case 'done':
        return { ...place, backgroundColor: (theme.vars ?? theme).palette.text.secondary };
      case 'coming':
        return {
          ...place,
          backgroundColor: ground,
          boxShadow: railRingOf(theme, inFlow ? 'flow' : 'rail', '2.5px'),
        };
      case 'target':
        return {
          ...place,
          backgroundColor: ground,
          boxShadow: `inset 0 0 0 3px ${accentOf(theme)}`,
          '& > span': { backgroundColor: accentOf(theme) },
        };
      case 'stage':
        return {
          ...place,
          backgroundColor: strong,
          boxShadow: `0 0 0 4px ${ground}`,
          '& > span': { backgroundColor: ground },
        };
    }
  };

const haloPaintOf =
  (own: boolean) =>
  (theme: Theme): CSSObject => ({
    ...placeOf('stage'),
    backgroundColor: own ? accentOf(theme) : inkOf(theme),
    animation: `${haloRun} 2.4s ease-out infinite`,
    '@media (prefers-reduced-motion: reduce)': { animation: 'none', opacity: 0 },
  });

const CORE: Record<LiveFollowNodeLook, string | null> = {
  done: null,
  coming: null,
  target: '0.75rem',
  stage: '0.625rem',
};

interface LiveFollowNodeProps {
  look: LiveFollowNodeLook;
  own: boolean;
  inFlow: boolean;
}

export const LiveFollowNode: FC<LiveFollowNodeProps> = ({ look, own, inFlow }) => {
  const core = CORE[look];
  const coreMark =
    core === null ? null : (
      <Box component="span" sx={{ width: core, height: core, borderRadius: '50%' }} />
    );
  const halo = look === 'stage' ? <Box component="span" aria-hidden sx={haloPaintOf(own)} /> : null;

  return (
    <>
      {halo}
      <Box component="span" aria-hidden sx={nodePaintOf(look, own, inFlow)}>
        {coreMark}
      </Box>
    </>
  );
};
