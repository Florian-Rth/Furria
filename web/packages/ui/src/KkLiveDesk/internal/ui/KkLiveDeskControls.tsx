import Stack from '@mui/material/Stack';
import type { CSSObject, Theme } from '@mui/material/styles';
import { alpha } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import type { FC } from 'react';
import { safeArea } from '../../../internal/safe-area';
import type { KkScheme } from '../../../internal/scheme-paint';
import { applyScheme } from '../../../internal/scheme-paint';
import { KkButton } from '../../../KkButton';
import { KkConsequenceNote } from '../../../KkConsequenceNote';
import { KkIcon } from '../../../KkIcon';
import { kkTokens } from '../../../tokens';
import type {
  KkLiveDeskContext,
  KkLiveDeskDeed,
  KkLiveDeskGo,
  KkLiveDeskPlacement,
} from '../../live-desk-types';
import { LIVE_DESK_WIDE } from '../live-desk-paint';
import { KkLiveDeskGoButton } from './KkLiveDeskGoButton';
import { KkLiveDeskRoundDeed } from './KkLiveDeskRoundDeed';

const { gutter, actionFadeHeight } = kkTokens.shell;

const fadeGradient = (bg: string): string =>
  `linear-gradient(to bottom, ${alpha(bg, 0)} 0, ${bg} ${actionFadeHeight}px)`;

const fadeScheme: KkScheme = {
  light: { backgroundImage: fadeGradient(kkTokens.color.light.bg) },
  dark: { backgroundImage: fadeGradient(kkTokens.color.dark.bg) },
};

const controlsPaintOf =
  (placement: KkLiveDeskPlacement) =>
  (theme: Theme): CSSObject => ({
    position: 'relative',
    isolation: 'isolate',
    minWidth: 0,
    gap: 1,
    ...(placement === 'column'
      ? { flexShrink: 0, [theme.breakpoints.up(LIVE_DESK_WIDE)]: { mt: 'auto' } }
      : {
          '&::before': {
            content: '""',
            position: 'absolute',
            zIndex: -1,
            top: -actionFadeHeight,
            left: `calc(-1 * ${safeArea('left', gutter)})`,
            right: `calc(-1 * ${safeArea('right', gutter)})`,
            bottom: `calc(-1 * ${safeArea('bottom', gutter)})`,
            pointerEvents: 'none',
            ...applyScheme(theme, fadeScheme),
          },
        }),
  });

interface KkLiveDeskControlsProps {
  placement: KkLiveDeskPlacement;
  context?: KkLiveDeskContext;
  go: KkLiveDeskGo;
  secondary?: KkLiveDeskDeed;
}

export const KkLiveDeskControls: FC<KkLiveDeskControlsProps> = ({
  placement,
  context,
  go,
  secondary,
}) => {
  const contextPart =
    context === undefined ? null : context.tone === 'consequence' ? (
      <KkConsequenceNote>{context.text}</KkConsequenceNote>
    ) : (
      <Typography
        component="p"
        sx={{ m: 0, typography: 'body2', color: 'text.secondary', textAlign: 'center' }}
      >
        {context.text}
      </Typography>
    );
  const round = placement === 'foot' && go.eyebrow !== null;
  const secondaryPart =
    secondary === undefined ? null : !round ? (
      <KkButton
        variant="outlined"
        size="large"
        fullWidth={placement === 'column'}
        startIcon={<KkIcon name={secondary.icon} size="small" />}
        loading={secondary.loading}
        disabled={secondary.disabled}
        onClick={secondary.onSelect}
        sx={placement === 'column' ? undefined : { flexShrink: 0, alignSelf: 'stretch' }}
      >
        {secondary.label}
      </KkButton>
    ) : (
      <KkLiveDeskRoundDeed deed={secondary} />
    );
  const goPart = <KkLiveDeskGoButton go={go} placement={placement} />;
  const deeds =
    placement === 'column' ? (
      <>
        {goPart}
        {secondaryPart}
      </>
    ) : (
      <Stack direction="row" sx={{ alignItems: 'center', gap: 1, minWidth: 0 }}>
        {secondaryPart}
        {goPart}
      </Stack>
    );

  return (
    <Stack data-kk-live-desk-controls={placement} sx={controlsPaintOf(placement)}>
      {contextPart}
      {deeds}
    </Stack>
  );
};
