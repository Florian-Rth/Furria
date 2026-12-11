import Stack from '@mui/material/Stack';
import type { CSSObject, Theme } from '@mui/material/styles';
import type { FC } from 'react';
import { accentWash } from '../../../internal/accent-wash';
import { redInk } from '../../../internal/red-ink';
import { KkIcon } from '../../../KkIcon';
import { kkTokens } from '../../../tokens';
import type { KkLiveDeskCallTone } from '../../live-desk-types';

export type KkLiveDeskCallSize = 'small' | 'large';

const chipPaintOf =
  (tone: KkLiveDeskCallTone, size: KkLiveDeskCallSize) =>
  (theme: Theme): CSSObject => {
    const palette = (theme.vars ?? theme).palette;
    const base: CSSObject = {
      alignItems: 'center',
      alignSelf: 'flex-start',
      flexShrink: 0,
      gap: 0.75,
      minHeight: size === 'large' ? '1.75rem' : '1.5rem',
      px: size === 'large' ? 1.5 : 1,
      borderRadius: `${kkTokens.radius.chip}px`,
      typography: size === 'large' ? 'body2' : 'caption',
      fontWeight: 700,
      lineHeight: 1,
      whiteSpace: 'nowrap',
    };

    switch (tone) {
      case 'called':
        return { ...base, ...accentWash(theme), ...redInk(theme) };
      case 'waiting':
        return {
          ...base,
          ...redInk(theme),
          boxShadow: `inset 0 0 0 ${kkTokens.line.hair}px ${palette.primary.main}`,
        };
      case 'quiet':
        return {
          ...base,
          color: 'text.secondary',
          boxShadow: `inset 0 0 0 ${kkTokens.line.hair}px ${palette.divider}`,
        };
    }
  };

interface KkLiveDeskCallChipProps {
  tone: KkLiveDeskCallTone;
  text: string;
  size?: KkLiveDeskCallSize;
}

export const KkLiveDeskCallChip: FC<KkLiveDeskCallChipProps> = ({ tone, text, size = 'small' }) => (
  <Stack direction="row" component="span" data-kk-live-call={tone} sx={chipPaintOf(tone, size)}>
    <KkIcon name="campaign" size="small" />
    <span>{text}</span>
  </Stack>
);
