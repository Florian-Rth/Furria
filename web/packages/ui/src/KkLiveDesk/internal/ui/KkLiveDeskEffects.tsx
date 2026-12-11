import Stack from '@mui/material/Stack';
import type { CSSObject, Theme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import type { FC } from 'react';
import { KkIcon } from '../../../KkIcon';
import { kkTokens } from '../../../tokens';
import type { KkLiveDeskEffect } from '../../live-desk-types';
import { deskEyebrowPaint, deskRulePaint } from '../live-desk-paint';

const blockPaint = (theme: Theme): CSSObject => ({
  ...deskRulePaint(theme),
  gap: 1,
  pt: 1.75,
  minWidth: 0,
  borderTopWidth: kkTokens.line.hair,
});

const ITEM_PAINT: CSSObject = {
  alignItems: 'center',
  gap: 1.25,
  minWidth: 0,
  minHeight: '1.75rem',
  typography: 'body2',
  fontWeight: 600,
  lineHeight: 1.25,
};

interface KkLiveDeskEffectsProps {
  label: string;
  effects: readonly KkLiveDeskEffect[];
}

export const KkLiveDeskEffects: FC<KkLiveDeskEffectsProps> = ({ label, effects }) => {
  const items = effects.map((effect) => {
    const fact =
      effect.fact === undefined ? null : (
        <Typography
          component="span"
          sx={{
            flexShrink: 0,
            ml: 'auto',
            typography: 'caption',
            fontWeight: 600,
            whiteSpace: 'nowrap',
            color: 'text.secondary',
          }}
        >
          {effect.fact}
        </Typography>
      );

    return (
      <Stack key={effect.key} direction="row" component="li" sx={ITEM_PAINT}>
        <Stack component="span" sx={{ color: 'text.secondary', flexShrink: 0 }}>
          <KkIcon name={effect.icon} size="small" />
        </Stack>
        <Typography component="span" sx={{ typography: 'inherit', flex: 1, minWidth: 0 }}>
          {effect.text}
        </Typography>
        {fact}
      </Stack>
    );
  });

  return (
    <Stack sx={blockPaint}>
      <Typography component="h3" variant="overline" sx={deskEyebrowPaint}>
        {label}
      </Typography>
      <Stack component="ul" sx={{ listStyle: 'none', m: 0, p: 0, minWidth: 0 }}>
        {items}
      </Stack>
    </Stack>
  );
};
