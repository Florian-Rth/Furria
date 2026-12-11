import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import type { CSSObject, Theme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import type { FC, ReactNode } from 'react';
import { raisedSurfaceScheme } from '../../../internal/raised-surface';
import { applyScheme } from '../../../internal/scheme-paint';
import { kkTokens } from '../../../tokens';
import type { KkLiveFollowDockTone } from '../live-follow-paint';

const { light, dark } = kkTokens.color;
const CALL_DOT = '0.875rem';

const liftScheme = {
  light: { boxShadow: '0 -1px 0 rgba(20,22,26,0.06), 0 10px 30px rgba(16,18,22,0.12)' },
  dark: { boxShadow: `0 0 0 1px ${dark.line2}, ${kkTokens.chrome.dark.lift}` },
};

const dockPaintOf =
  (tone: KkLiveFollowDockTone) =>
  (theme: Theme): CSSObject => {
    const shape: CSSObject = {
      position: 'relative',
      minWidth: 0,
      gap: 0.5,
      borderRadius: `${kkTokens.radius.chip}px`,
      px: 2.25,
      py: 2,
    };

    switch (tone) {
      case 'call':
        return {
          ...shape,
          backgroundColor: light.red,
          color: light.onRedDk,
          boxShadow: kkTokens.shadow.raised,
        };
      case 'plain':
        return { ...shape, ...applyScheme(theme, raisedSurfaceScheme, liftScheme) };
      case 'quiet':
        return {
          ...shape,
          py: 1.5,
          border: `${kkTokens.line.hair}px dashed ${(theme.vars ?? theme).palette.divider}`,
        };
    }
  };

const eyebrowPaintOf = (tone: KkLiveFollowDockTone): CSSObject => ({
  ...kkTokens.eyebrow,
  color: tone === 'call' ? 'inherit' : 'text.secondary',
  opacity: tone === 'call' ? 0.9 : 1,
});

const titlePaintOf =
  (display: boolean, tone: KkLiveFollowDockTone) =>
  (theme: Theme): CSSObject =>
    display
      ? { ...theme.typography.display, textTransform: 'uppercase' }
      : tone === 'quiet'
        ? { ...theme.typography.body2, fontWeight: 700, color: 'text.secondary' }
        : {
            ...theme.typography.h3,
            fontFamily: kkTokens.font.body,
            fontWeight: 900,
            letterSpacing: 0,
          };

const linePaintOf = (tone: KkLiveFollowDockTone): CSSObject => ({
  fontWeight: 800,
  color: tone === 'call' ? 'inherit' : 'text.secondary',
});

const callDotPaint: CSSObject = {
  position: 'absolute',
  top: '1.125rem',
  right: '1.125rem',
  width: CALL_DOT,
  height: CALL_DOT,
  borderRadius: '50%',
  border: '3px solid currentColor',
  animation: kkTokens.motion.breath,
};

interface KkLiveFollowDockProps {
  tone: KkLiveFollowDockTone;
  eyebrow: string;
  title: string;
  display: boolean;
  line: string;
  label: string;
  children?: ReactNode;
}

export const KkLiveFollowDock: FC<KkLiveFollowDockProps> = ({
  tone,
  eyebrow,
  title,
  display,
  line,
  label,
  children,
}) => {
  const callDot = tone === 'call' ? <Box component="span" aria-hidden sx={callDotPaint} /> : null;
  const lineMark =
    line === '' ? null : (
      <Typography variant="body2" component="p" sx={linePaintOf(tone)}>
        {line}
      </Typography>
    );
  const live = tone === 'call' ? 'assertive' : 'polite';

  return (
    <Stack
      component="section"
      aria-label={label}
      aria-live={live}
      data-kk-live-follow-dock={tone}
      sx={dockPaintOf(tone)}
    >
      {callDot}
      <Typography variant="overline" component="p" sx={eyebrowPaintOf(tone)}>
        {eyebrow}
      </Typography>
      <Typography component="p" sx={titlePaintOf(display, tone)}>
        {title}
      </Typography>
      {lineMark}
      {children}
    </Stack>
  );
};
