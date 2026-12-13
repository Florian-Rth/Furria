import Box from '@mui/material/Box';
import type { CSSObject, Theme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import { motion } from 'motion/react';
import type { FC } from 'react';
import { redInk } from '../../../internal/red-ink';
import { KkChip } from '../../../KkChip';
import { kkMotion } from '../../../kk-motion';
import { kkTokens } from '../../../tokens';
import type { KkLiveFollowRail, KkLiveFollowStopKind } from '../live-follow-paint';
import { bandFill, NUMBER_INSET, NUMBER_WIDTH, TEXT_INSET } from '../live-follow-paint';
import type { LiveFollowNodeLook } from './LiveFollowNode';
import { LiveFollowNode } from './LiveFollowNode';
import { LiveFollowRailSegment } from './LiveFollowRailSegment';

const HEIGHTS: Record<LiveFollowNodeLook, number> = {
  done: 5.5,
  coming: 6.5,
  target: 8,
  stage: 11.5,
};

const ONE_LINE: CSSObject = {
  display: 'block',
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
};

const rowPaintOf =
  (look: LiveFollowNodeLook, own: boolean) =>
  (theme: Theme): CSSObject => ({
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    gap: 1.25,
    minHeight: theme.spacing(HEIGHTS[look]),
    pl: TEXT_INSET,
    pr: 2.5,
    ...(look === 'stage' ? bandFill(theme, own ? 'accent' : 'ink') : {}),
  });

const numberPaintOf =
  (look: LiveFollowNodeLook, own: boolean) =>
  (theme: Theme): CSSObject => {
    const strong = look === 'stage' || look === 'target';

    return {
      ...(strong ? theme.typography.h3 : theme.typography.h4),
      position: 'absolute',
      left: NUMBER_INSET,
      width: NUMBER_WIDTH,
      textAlign: 'right',
      fontVariantNumeric: 'tabular-nums',
      color: strong ? 'text.primary' : 'text.disabled',
      ...(own && look !== 'done' ? redInk(theme) : {}),
    };
  };

const titlePaintOf =
  (look: LiveFollowNodeLook) =>
  (theme: Theme): CSSObject => {
    switch (look) {
      case 'done':
        return { ...ONE_LINE, ...theme.typography.body1, fontWeight: 700, color: 'text.secondary' };
      case 'coming':
        return { ...ONE_LINE, ...theme.typography.body1, fontWeight: 800 };
      case 'target':
        return {
          ...ONE_LINE,
          ...theme.typography.h3,
          fontFamily: kkTokens.font.body,
          fontWeight: 900,
          letterSpacing: 0,
        };
      case 'stage':
        return { ...ONE_LINE, ...theme.typography.h1, textTransform: 'uppercase', lineHeight: 1.2 };
    }
  };

const eyebrowPaintOf =
  (own: boolean) =>
  (theme: Theme): CSSObject => ({
    ...ONE_LINE,
    display: 'block',
    ...kkTokens.eyebrow,
    color: 'text.primary',
    ...(own ? redInk(theme) : {}),
  });

const META: CSSObject = { ...ONE_LINE, display: 'block', fontWeight: 600, color: 'text.secondary' };

const lookOf = (kind: KkLiveFollowStopKind, target: boolean): LiveFollowNodeLook =>
  kind === 'coming' && target ? 'target' : kind;

interface KkLiveFollowStopProps {
  kind: KkLiveFollowStopKind;
  number: string;
  title: string;
  meta: string;
  eyebrow: string;
  own: boolean;
  target: boolean;
  chip: string;
  inFlow: boolean;
  railAbove: KkLiveFollowRail;
  railBelow: KkLiveFollowRail;
  focused: boolean;
}

export const KkLiveFollowStop: FC<KkLiveFollowStopProps> = ({
  kind,
  number,
  title,
  meta,
  eyebrow,
  own,
  target,
  chip,
  inFlow,
  railAbove,
  railBelow,
  focused,
}) => {
  const look = lookOf(kind, target);
  const current = kind === 'stage' ? 'step' : undefined;
  const eyebrowMark =
    eyebrow === '' ? null : (
      <Typography variant="overline" component="span" sx={eyebrowPaintOf(own)}>
        {eyebrow}
      </Typography>
    );
  const metaMark =
    meta === '' || kind === 'done' ? null : (
      <Typography variant="caption" component="span" sx={META}>
        {meta}
      </Typography>
    );
  const chipMark =
    chip === '' ? null : (
      <KkChip tone="accent" size="small">
        {chip}
      </KkChip>
    );

  return (
    <motion.li
      layout="position"
      transition={kkMotion.layoutGlide}
      aria-current={current}
      data-kk-live-follow-focus={focused}
      data-kk-live-follow-stop={kind}
    >
      <Box sx={rowPaintOf(look, own)}>
        <LiveFollowRailSegment rail={railAbove} half="above" />
        <LiveFollowRailSegment rail={railBelow} half="below" />
        <Box component="span" aria-hidden sx={numberPaintOf(look, own)}>
          {number}
        </Box>
        <LiveFollowNode look={look} own={own} inFlow={inFlow} />
        <Box sx={{ flex: 1, minWidth: 0 }}>
          {eyebrowMark}
          <Typography component="span" sx={titlePaintOf(look)}>
            {title}
          </Typography>
          {metaMark}
        </Box>
        {chipMark}
      </Box>
    </motion.li>
  );
};
