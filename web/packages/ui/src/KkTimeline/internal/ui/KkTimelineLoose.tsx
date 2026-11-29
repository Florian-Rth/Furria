import Box from '@mui/material/Box';
import type { FC } from 'react';
import { goldInkOf } from '../../../internal/gold-ink';
import { kkTokens } from '../../../tokens';
import { spanPlaceOf, stepBlockInset } from '../timeline-paint';

interface KkTimelineLooseProps {
  from: number;
  to: number;
  text: string;
  selected: boolean;
}

export const KkTimelineLoose: FC<KkTimelineLooseProps> = ({ from, to, text, selected }) => (
  <Box
    aria-hidden
    data-kk-timeline-loose
    style={spanPlaceOf({ from, to })}
    sx={{ position: 'absolute', top: 0, bottom: 0, pointerEvents: 'none', zIndex: 1 }}
  >
    <Box
      data-selected={selected}
      sx={(theme) => {
        const palette = (theme.vars ?? theme).palette;

        return {
          position: 'absolute',
          inset: stepBlockInset,
          display: 'grid',
          placeItems: 'center',
          px: 0.5,
          overflow: 'clip',
          borderRadius: `${kkTokens.radius.bar}px`,
          borderWidth: kkTokens.line.section,
          borderStyle: 'dashed',
          borderColor: palette.warning.main,
          backgroundColor: `color-mix(in srgb, ${palette.warning.main} 14%, ${palette.background.paper})`,
          typography: 'caption',
          fontWeight: 800,
          lineHeight: 1,
          whiteSpace: 'nowrap',
          fontVariantNumeric: 'tabular-nums',
          ...goldInkOf(theme),
          '&[data-selected="true"]': {
            borderStyle: 'solid',
            backgroundColor: `color-mix(in srgb, ${palette.warning.main} 32%, ${palette.background.paper})`,
          },
        };
      }}
    >
      {text}
    </Box>
  </Box>
);
