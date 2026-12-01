import Box from '@mui/material/Box';
import type { Theme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import { motion } from 'motion/react';
import type { FC } from 'react';
import { kkTokens } from '../../../tokens';
import { SONG_BAND_VAR, spanPlaceOf } from '../timeline-paint';
import type { KkTimelinePan } from '../use-sticky-name';
import { useStickyName } from '../use-sticky-name';

const palette = (theme: Theme) => (theme.vars ?? theme).palette;

const ONE_LINE = {
  lineHeight: 1,
  whiteSpace: 'nowrap',
  overflow: 'clip',
  textOverflow: 'ellipsis',
} as const;

interface KkTimelineRegionProps {
  from: number;
  to: number;
  number: number;
  name: string;
  meta: string;
  selected: boolean;
  pan: KkTimelinePan;
}

export const KkTimelineRegion: FC<KkTimelineRegionProps> = ({
  from,
  to,
  number,
  name,
  meta,
  selected,
  pan,
}) => {
  const place = spanPlaceOf({ from, to });
  const sticky = useStickyName(pan, from);

  return (
    <Box
      data-kk-timeline-region={number}
      data-selected={selected}
      style={place}
      sx={(theme) => ({
        position: 'absolute',
        top: 0,
        bottom: 0,
        pointerEvents: 'none',
        borderLeft: `${kkTokens.line.section}px solid ${palette(theme).text.primary}`,
        backgroundColor: 'transparent',
        transition: 'background-color 200ms ease-out',
        '&[data-selected="true"]': {
          backgroundColor: `color-mix(in srgb, ${palette(theme).text.primary} 7%, transparent)`,
        },
      })}
    >
      <Box
        ref={sticky.chipRef}
        sx={{
          display: 'grid',
          alignItems: 'center',
          height: `var(${SONG_BAND_VAR})`,
          px: 0.5,
          overflow: 'clip',
        }}
      >
        <Box
          ref={sticky.nameRef}
          component={motion.span}
          style={{ x: sticky.x }}
          sx={{
            display: 'grid',
            gridTemplateColumns: 'auto minmax(0, max-content) minmax(0, max-content)',
            justifySelf: 'start',
            alignItems: 'center',
            columnGap: 0.5,
            minWidth: 0,
            maxWidth: '100%',
            willChange: 'transform',
          }}
        >
          <Typography
            component="span"
            variant="caption"
            sx={(theme) => ({
              ...ONE_LINE,
              minWidth: '0.875rem',
              paddingInline: '0.1875rem',
              paddingBlock: '0.0625rem',
              textAlign: 'center',
              fontWeight: 800,
              fontVariantNumeric: 'tabular-nums',
              borderRadius: `${kkTokens.radius.bar}px`,
              color: selected ? palette(theme).background.paper : palette(theme).text.primary,
              backgroundColor: selected ? palette(theme).text.primary : 'transparent',
              boxShadow: `inset 0 0 0 ${kkTokens.line.hair}px ${palette(theme).text.primary}`,
            })}
          >
            {number}
          </Typography>
          <Typography component="span" variant="caption" sx={{ ...ONE_LINE, fontWeight: 800 }}>
            {name}
          </Typography>
          <Typography
            component="span"
            variant="caption"
            sx={{ ...ONE_LINE, color: 'text.secondary', fontVariantNumeric: 'tabular-nums' }}
          >
            {meta}
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};
