import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Stack from '@mui/material/Stack';
import type { CSSObject, Theme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import type { FC } from 'react';
import { KkChrome } from './internal/KkChrome';
import { KkIcon } from './KkIcon';
import { LiveFollowBadge } from './KkLiveFollow/internal/ui/LiveFollowBadge';
import type { KkLiveFollowBadgeMode } from './KkLiveFollow/KkLiveFollow';
import type { KkSx } from './kk-sx';
import { kkTokens } from './tokens';

export type KkLiveBarTone = 'plain' | 'call';

const { light } = kkTokens.color;
const CALL_DOT = '0.75rem';
const BAR_DENSITY = 1;

const pressPaint: CSSObject = {
  width: '100%',
  minWidth: 0,
  minHeight: '3.5rem',
  justifyContent: 'flex-start',
  gap: 1.5,
  px: 2,
  py: 1,
  borderRadius: 'inherit',
  textAlign: 'start',
  color: 'inherit',
};

const callPaint: CSSObject = {
  borderRadius: `${kkTokens.radius.base}px`,
  backgroundColor: light.red,
  color: light.onRedDk,
  boxShadow: kkTokens.shadow.raised,
};

const callDotPaint: CSSObject = {
  width: CALL_DOT,
  height: CALL_DOT,
  flexShrink: 0,
  borderRadius: '50%',
  border: '3px solid currentColor',
  animation: kkTokens.motion.breath,
};

const textPaint: CSSObject = { flex: 1, minWidth: 0 };

const titlePaint = (theme: Theme): CSSObject => ({
  ...theme.typography.body1,
  fontWeight: 900,
  lineHeight: 1.2,
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
});

const linePaintOf = (tone: KkLiveBarTone): CSSObject => ({
  fontWeight: 700,
  color: tone === 'call' ? 'inherit' : 'text.secondary',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
});

const openGlyphPaint: CSSObject = { flexShrink: 0, transform: 'rotate(-90deg)' };

interface KkLiveBarProps {
  tone: KkLiveBarTone;
  badge: string;
  badgeMode: KkLiveFollowBadgeMode;
  title: string;
  line: string;
  label: string;
  onOpen: () => void;
  sx?: KkSx;
}

export const KkLiveBar: FC<KkLiveBarProps> = ({
  tone,
  badge,
  badgeMode,
  title,
  line,
  label,
  onOpen,
  sx,
}) => {
  const lead =
    tone === 'call' ? (
      <Box component="span" aria-hidden sx={callDotPaint} />
    ) : (
      <LiveFollowBadge mode={badgeMode} label={badge} />
    );
  const lineMark =
    line === '' ? null : (
      <Typography variant="caption" component="span" sx={linePaintOf(tone)}>
        {line}
      </Typography>
    );
  const press = (
    <ButtonBase
      onClick={onOpen}
      aria-label={label}
      aria-haspopup="dialog"
      data-kk-live-bar={tone}
      sx={pressPaint}
    >
      {lead}
      <Stack component="span" sx={textPaint}>
        <Typography component="span" sx={titlePaint}>
          {title}
        </Typography>
        {lineMark}
      </Stack>
      <KkIcon name="chevron" size="small" sx={openGlyphPaint} />
    </ButtonBase>
  );

  if (tone === 'call') {
    return (
      <Stack aria-live="assertive" sx={[callPaint, ...(Array.isArray(sx) ? sx : [sx])]}>
        {press}
      </Stack>
    );
  }

  return (
    <KkChrome density={BAR_DENSITY} sx={sx}>
      {press}
    </KkChrome>
  );
};
