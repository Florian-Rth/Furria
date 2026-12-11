import Stack from '@mui/material/Stack';
import type { CSSObject, Theme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import type { FC, ReactNode } from 'react';
import { redInk } from '../../../internal/red-ink';
import type { KkIconName } from '../../../KkIcon';
import { KkIcon } from '../../../KkIcon';
import { kkTokens } from '../../../tokens';
import { deskEyebrowPaint, deskInkWash, deskRulePaint } from '../live-desk-paint';

export type KkLiveDeskRowKickerTone = 'accent' | 'muted';
export type KkLiveDeskRowState = 'plain' | 'marked' | 'dimmed';

const LEAD_WIDTH = '1.5rem';

const rowPaintOf =
  (state: KkLiveDeskRowState) =>
  (theme: Theme): CSSObject => ({
    ...deskRulePaint(theme),
    alignItems: 'center',
    gap: 1,
    minWidth: 0,
    minHeight: '3rem',
    px: 1.75,
    py: 1.25,
    '&:not(:last-of-type)': { borderBottomWidth: kkTokens.line.hair },
    ...(state === 'marked' ? { bgcolor: deskInkWash(theme, '5%') } : {}),
    ...(state === 'dimmed' ? { opacity: kkTokens.opacity.dimmed } : {}),
  });

const kickerPaintOf =
  (tone: KkLiveDeskRowKickerTone) =>
  (theme: Theme): CSSObject => ({
    ...deskEyebrowPaint,
    display: 'block',
    mb: 0.625,
    ...(tone === 'accent' ? redInk(theme) : {}),
  });

interface KkLiveDeskRowProps {
  number?: string;
  icon?: KkIconName;
  kicker?: string;
  kickerTone?: KkLiveDeskRowKickerTone;
  title: string;
  meta?: string;
  trailing?: ReactNode;
  state?: KkLiveDeskRowState;
}

export const KkLiveDeskRow: FC<KkLiveDeskRowProps> = ({
  number,
  icon,
  kicker,
  kickerTone = 'muted',
  title,
  meta,
  trailing,
  state = 'plain',
}) => {
  const lead =
    number === undefined ? (
      icon === undefined ? null : (
        <KkIcon name={icon} size="small" />
      )
    ) : (
      <Typography component="span" sx={{ typography: 'h3', color: 'text.disabled' }}>
        {number}
      </Typography>
    );
  const kickerPart =
    kicker === undefined ? null : (
      <Typography component="span" variant="overline" sx={kickerPaintOf(kickerTone)}>
        {kicker}
      </Typography>
    );
  const metaPart =
    meta === undefined ? null : (
      <Typography
        component="span"
        noWrap
        sx={{ display: 'block', typography: 'caption', fontWeight: 600, color: 'text.secondary' }}
      >
        {meta}
      </Typography>
    );
  const trailingPart =
    trailing === undefined ? null : (
      <Stack direction="row" sx={{ alignItems: 'center', flexShrink: 0, ml: 'auto' }}>
        {trailing}
      </Stack>
    );

  return (
    <Stack direction="row" component="li" sx={rowPaintOf(state)}>
      <Stack
        component="span"
        sx={{
          width: LEAD_WIDTH,
          flexShrink: 0,
          alignItems: 'flex-end',
          color: 'text.secondary',
        }}
      >
        {lead}
      </Stack>
      <Stack component="span" sx={{ minWidth: 0, flex: 1 }}>
        {kickerPart}
        <Typography
          component="span"
          sx={{
            typography: 'subtitle2',
            fontWeight: 800,
            lineHeight: 1.25,
            overflowWrap: 'anywhere',
          }}
        >
          {title}
        </Typography>
        {metaPart}
      </Stack>
      {trailingPart}
    </Stack>
  );
};
