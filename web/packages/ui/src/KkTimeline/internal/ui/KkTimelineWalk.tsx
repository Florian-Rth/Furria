import Box from '@mui/material/Box';
import type { CSSObject, Theme } from '@mui/material/styles';
import type { FC } from 'react';
import { kkTokens } from '../../../tokens';
import { spanPlaceOf, stepBlockInset } from '../timeline-paint';
import { KkTimelineGlyph } from './KkTimelineGlyph';

export interface KkTimelineWalkBand {
  key: string;
  from: number;
  to: number;
}

const WALK_CONTAINER = 'kk-timeline-walk';

const blue = (theme: Theme): string => (theme.vars ?? theme).palette.info.main;

const tinted = (theme: Theme, amount: string): string =>
  `color-mix(in srgb, ${blue(theme)} ${amount}, transparent)`;

const bandPaint = (theme: Theme): CSSObject => ({
  position: 'absolute',
  inset: stepBlockInset,
  display: 'flex',
  justifyContent: 'flex-end',
  alignItems: 'flex-end',
  minWidth: 0,
  px: 0.375,
  pb: 0.375,
  borderRadius: `${kkTokens.radius.bar}px`,
  color: blue(theme),
  backgroundColor: tinted(theme, '18%'),
  boxShadow: `inset 0 -${kkTokens.line.section}px 0 ${blue(theme)}`,
  containerType: 'inline-size',
  containerName: WALK_CONTAINER,
  overflow: 'clip',
  '&[data-selected="true"]': {
    backgroundColor: tinted(theme, '34%'),
    boxShadow: `inset 0 0 0 ${kkTokens.line.section}px ${blue(theme)}`,
  },
  [`@container ${WALK_CONTAINER} (max-width: 1.25rem)`]: {
    '& [data-kk-score-glyph]': { display: 'none' },
  },
});

interface KkTimelineWalkProps {
  walk: KkTimelineWalkBand;
  selected: boolean;
}

export const KkTimelineWalk: FC<KkTimelineWalkProps> = ({ walk, selected }) => {
  const place = spanPlaceOf(walk);

  return (
    <Box style={place} sx={{ position: 'absolute', top: 0, bottom: 0, pointerEvents: 'none' }}>
      <Box
        component="span"
        data-kk-timeline-walk={walk.key}
        data-selected={selected}
        sx={bandPaint}
      >
        <KkTimelineGlyph kind="movement" present size="tiny" />
      </Box>
    </Box>
  );
};
