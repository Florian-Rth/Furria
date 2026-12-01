import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import type { Theme } from '@mui/material/styles';
import type { FC } from 'react';
import { focusRing } from '../../../internal/focus-ring';
import { percentOf } from '../../../internal/score-paint';
import { kkTokens } from '../../../tokens';
import { CUT_LABEL, watchWholeLabel } from '../watch-whole-label';

const INSET = '0.1875rem';
const STACKED_INSET = '0.0625rem';
const MOST_LABELLED_ROWS = 2;

const palette = (theme: Theme) => (theme.vars ?? theme).palette;

interface KkTimelineBlockProps {
  start: number;
  end: number;
  row: number;
  rows: number;
  title: string;
  selected: boolean;
  label: string;
  onPress: () => void;
}

export const KkTimelineBlock: FC<KkTimelineBlockProps> = ({
  start,
  end,
  row,
  rows,
  title,
  selected,
  label,
  onPress,
}) => {
  const inset = rows === 1 ? INSET : STACKED_INSET;
  const place = {
    left: percentOf(start),
    width: percentOf(Math.max(0, end - start)),
    top: `calc(${percentOf(row / rows)} + ${inset})`,
    height: `calc(${percentOf(1 / rows)} - 2 * ${inset})`,
  };
  const labelDisplay = rows <= MOST_LABELLED_ROWS ? undefined : 'none';

  return (
    <ButtonBase
      aria-label={label}
      aria-pressed={selected}
      onClick={onPress}
      data-kk-timeline-block
      data-selected={selected}
      style={place}
      sx={(theme) => ({
        position: 'absolute',
        minWidth: 0,
        justifyContent: 'flex-start',
        gap: 0.75,
        px: 0.75,
        overflow: 'clip',
        containerType: 'inline-size',
        borderRadius: `${kkTokens.radius.bar}px`,
        backgroundColor: `color-mix(in srgb, ${palette(theme).info.main} 16%, ${palette(theme).background.paper})`,
        color: palette(theme).text.primary,
        boxShadow: `inset 0 0 0 ${kkTokens.line.hair}px color-mix(in srgb, ${palette(theme).info.main} 45%, transparent)`,
        '&[data-selected="true"]': {
          backgroundColor: palette(theme).text.primary,
          color: palette(theme).background.paper,
          boxShadow: 'none',
        },
        ...focusRing(theme),
        '&:focus-visible': { outlineOffset: -2, zIndex: 2 },
      })}
    >
      <Box
        component="span"
        ref={watchWholeLabel}
        sx={{
          ...CUT_LABEL,
          minWidth: 0,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
          typography: 'caption',
          fontWeight: 800,
          lineHeight: 1.1,
          display: labelDisplay,
          '@container (max-width: 4.5rem)': { display: 'none' },
        }}
      >
        {title}
      </Box>
    </ButtonBase>
  );
};
