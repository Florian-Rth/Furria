import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import type { Theme } from '@mui/material/styles';
import type { FC } from 'react';
import { focusRing } from '../../../internal/focus-ring';
import { percentOf } from '../../../internal/score-paint';
import { kkTokens } from '../../../tokens';
import { CUT_LABEL, watchWholeLabel } from '../watch-whole-label';

const INSET = '0.1875rem';

const palette = (theme: Theme) => (theme.vars ?? theme).palette;

interface KkTimelineBlockProps {
  start: number;
  end: number;
  title: string;
  selected: boolean;
  label: string;
  onPress: () => void;
}

export const KkTimelineBlock: FC<KkTimelineBlockProps> = ({
  start,
  end,
  title,
  selected,
  label,
  onPress,
}) => {
  const place = { left: percentOf(start), width: percentOf(Math.max(0, end - start)) };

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
        top: INSET,
        bottom: INSET,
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
          '@container (max-width: 4.5rem)': { display: 'none' },
        }}
      >
        {title}
      </Box>
    </ButtonBase>
  );
};
