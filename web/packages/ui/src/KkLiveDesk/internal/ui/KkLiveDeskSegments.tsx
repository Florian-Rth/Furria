import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import type { CSSObject, Theme } from '@mui/material/styles';
import type { FC } from 'react';
import { kkTokens } from '../../../tokens';
import type { KkLiveDeskSegment, KkLiveDeskSegmentCell } from '../../live-desk-types';

const SEGMENT_HEIGHT = '0.75rem';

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
        return { ...base, bgcolor: 'text.secondary' };
      case 'now':
        return { ...base, bgcolor: 'text.primary', boxShadow: `0 0 0 3px ${palette.divider}` };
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
  doneLabel: string;
  restLabel: string;
}

export const KkLiveDeskSegments: FC<KkLiveDeskSegmentsProps> = ({
  segments,
  doneLabel,
  restLabel,
}) => {
  const cells = segments.map((segment) => (
    <Box key={segment.key} component="li" sx={segmentPaintOf(segment.state)} />
  ));

  return (
    <Stack sx={{ gap: 1.25, minWidth: 0 }}>
      <Box
        component="ol"
        aria-hidden
        sx={{
          listStyle: 'none',
          m: 0,
          p: 0,
          display: 'grid',
          gridAutoFlow: 'column',
          gridAutoColumns: 'minmax(0, 1fr)',
          gap: 0.625,
        }}
      >
        {cells}
      </Box>
      <Stack
        direction="row"
        sx={{
          justifyContent: 'space-between',
          gap: 1,
          typography: 'body2',
          fontWeight: 600,
          color: 'text.secondary',
        }}
      >
        <span>{doneLabel}</span>
        <span>{restLabel}</span>
      </Stack>
    </Stack>
  );
};
