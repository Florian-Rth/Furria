import Stack from '@mui/material/Stack';
import type { CSSObject, Theme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import type { FC } from 'react';
import { redInk } from '../../../internal/red-ink';
import type { KkLiveFollowBadgeMode, KkLiveFollowTone } from '../live-follow-paint';
import { LiveFollowBadge } from './LiveFollowBadge';
import { LiveFollowTile } from './LiveFollowTile';

const ONE_LINE: CSSObject = { whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' };

const kickerPaintOf =
  (tone: KkLiveFollowTone) =>
  (theme: Theme): CSSObject => ({
    ...ONE_LINE,
    flex: 1,
    minWidth: 0,
    fontWeight: 800,
    color: 'text.secondary',
    ...(tone === 'accent' ? redInk(theme) : {}),
  });

const TITLE: CSSObject = { ...ONE_LINE, textTransform: 'uppercase', lineHeight: 1.2 };
const META: CSSObject = { ...ONE_LINE, display: 'block', fontWeight: 600, color: 'text.secondary' };

interface KkLiveFollowHeadProps {
  count: string;
  kicker: string;
  title: string;
  meta: string;
  tone: KkLiveFollowTone;
  badge: string;
  badgeMode: KkLiveFollowBadgeMode;
  label: string;
}

export const KkLiveFollowHead: FC<KkLiveFollowHeadProps> = ({
  count,
  kicker,
  title,
  meta,
  tone,
  badge,
  badgeMode,
  label,
}) => (
  <Stack
    component="header"
    direction="row"
    aria-label={label}
    data-kk-live-follow-head
    sx={{ alignItems: 'flex-end', gap: 2, minWidth: 0, pt: 0.5 }}
  >
    <LiveFollowTile value={count} />
    <Stack sx={{ flex: 1, minWidth: 0, pb: 0.25 }}>
      <Stack direction="row" sx={{ alignItems: 'center', gap: 1, minWidth: 0 }}>
        <Typography variant="body2" component="span" sx={kickerPaintOf(tone)}>
          {kicker}
        </Typography>
        <LiveFollowBadge mode={badgeMode} label={badge} />
      </Stack>
      <Typography variant="h1" component="p" sx={TITLE}>
        {title}
      </Typography>
      <Typography variant="caption" component="span" sx={META}>
        {meta}
      </Typography>
    </Stack>
  </Stack>
);
