import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import type { CSSObject, Theme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import type { FC } from 'react';
import { KkIcon } from '../../../KkIcon';
import { kkTokens } from '../../../tokens';
import type { KkLiveDeskFact, KkLiveDeskMode } from '../../live-desk-types';
import { deskPanelPaint, deskRulePaint } from '../live-desk-paint';
import { KkLiveDeskBadge } from './KkLiveDeskBadge';

const stripPaint = (theme: Theme): CSSObject => ({
  ...deskPanelPaint(theme),
  alignItems: 'center',
  flexWrap: 'wrap',
  columnGap: 1.5,
  rowGap: 0.75,
  minHeight: '3rem',
  px: 1.5,
  py: 0.75,
});

const dividerPaint = (theme: Theme): CSSObject => ({
  ...deskRulePaint(theme),
  alignSelf: 'stretch',
  flexShrink: 0,
  my: 0.5,
  borderLeftWidth: kkTokens.line.hair,
});

const FACT_PAINT: CSSObject = {
  alignItems: 'center',
  gap: 0.75,
  minWidth: 0,
  typography: 'caption',
  fontWeight: 600,
  color: 'text.secondary',
  whiteSpace: 'nowrap',
};

interface KkLiveDeskStatusProps {
  mode: KkLiveDeskMode;
  badge: string;
  progress: string;
  facts: readonly KkLiveDeskFact[];
}

export const KkLiveDeskStatus: FC<KkLiveDeskStatusProps> = ({ mode, badge, progress, facts }) => {
  const factItems = facts.map((fact) => (
    <Stack key={fact.key} direction="row" component="li" sx={FACT_PAINT}>
      <KkIcon name={fact.icon} size="small" />
      <span>{fact.text}</span>
    </Stack>
  ));

  return (
    <Stack direction="row" data-kk-live-desk-status={mode} sx={stripPaint}>
      <KkLiveDeskBadge mode={mode} label={badge} />
      <Box aria-hidden sx={dividerPaint} />
      <Typography
        component="p"
        aria-live="polite"
        sx={{ m: 0, typography: 'subtitle2', fontWeight: 800, whiteSpace: 'nowrap' }}
      >
        {progress}
      </Typography>
      <Stack
        direction="row"
        component="ul"
        sx={{ listStyle: 'none', m: 0, p: 0, ml: 'auto', gap: 2, minWidth: 0 }}
      >
        {factItems}
      </Stack>
    </Stack>
  );
};
