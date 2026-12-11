import Box from '@mui/material/Box';
import type { CSSObject, Theme } from '@mui/material/styles';
import type { FC } from 'react';
import { kkTokens } from '../../../tokens';
import type { KkLiveDeskSegment, KkLiveDeskSegmentCell } from '../../live-desk-types';

const SEGMENT_HEIGHT = '0.5rem';

const segmentPaintOf =
  (segment: KkLiveDeskSegment) =>
  (theme: Theme): CSSObject => {
    const palette = (theme.vars ?? theme).palette;
    const base: CSSObject = {
      height: SEGMENT_HEIGHT,
      borderRadius: `${kkTokens.radius.bar}px`,
      bgcolor: 'divider',
    };

    switch (segment) {
      case 'done':
        return { ...base, bgcolor: 'text.disabled' };
      case 'now':
        return { ...base, bgcolor: 'text.primary' };
      case 'next':
        return {
          ...base,
          bgcolor: 'transparent',
          boxShadow: `inset 0 0 0 ${kkTokens.line.section}px ${palette.primary.main}`,
        };
      case 'coming':
        return base;
    }
  };

interface KkLiveDeskSegmentsProps {
  segments: readonly KkLiveDeskSegmentCell[];
}

export const KkLiveDeskSegments: FC<KkLiveDeskSegmentsProps> = ({ segments }) => {
  const cells = segments.map((segment) => (
    <Box key={segment.key} component="li" sx={segmentPaintOf(segment.state)} />
  ));

  return (
    <Box
      component="ol"
      aria-hidden
      sx={{
        listStyle: 'none',
        m: 0,
        p: 0,
        flex: 1,
        minWidth: 0,
        display: 'grid',
        gridAutoFlow: 'column',
        gridAutoColumns: 'minmax(0, 1fr)',
        gap: 0.5,
      }}
    >
      {cells}
    </Box>
  );
};
