import BookmarkBorderRoundedIcon from '@mui/icons-material/BookmarkBorderRounded';
import DirectionsWalkRoundedIcon from '@mui/icons-material/DirectionsWalkRounded';
import MusicNoteRoundedIcon from '@mui/icons-material/MusicNoteRounded';
import VideocamRoundedIcon from '@mui/icons-material/VideocamRounded';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Stack from '@mui/material/Stack';
import type { SvgIconProps } from '@mui/material/SvgIcon';
import Typography from '@mui/material/Typography';
import type { ComponentType, FC } from 'react';
import { focusRing } from '../../../internal/focus-ring';
import { kkTokens } from '../../../tokens';
import { LANE_KEY_WIDTH } from '../lane-sizes';
import type { KkTimelineLaneKind, KkTimelineLaneLabels, KkTimelineRows } from '../timeline-paint';
import { LANE_PLACES, shownLanesOf } from '../timeline-paint';

const LANE_ICONS: Readonly<Record<KkTimelineLaneKind, ComponentType<SvgIconProps> | null>> = {
  ruler: null,
  parts: BookmarkBorderRoundedIcon,
  wave: MusicNoteRoundedIcon,
  steps: DirectionsWalkRoundedIcon,
  videos: VideocamRoundedIcon,
};

const RULER_LINE = {
  borderBottomWidth: kkTokens.line.hair,
  borderBottomStyle: 'solid',
  borderBottomColor: 'divider',
} as const;

export interface KkTimelineLaneAction {
  lane: KkTimelineLaneKind;
  label: string;
  onPress: () => void;
}

interface KkTimelineLaneKeysProps {
  rows: KkTimelineRows;
  labels: KkTimelineLaneLabels;
  actions: readonly KkTimelineLaneAction[];
}

export const KkTimelineLaneKeys: FC<KkTimelineLaneKeysProps> = ({ rows, labels, actions }) => {
  const keys = shownLanesOf(rows).map((kind) => {
    const Icon = LANE_ICONS[kind];
    const icon = Icon === null ? null : <Icon fontSize="small" />;
    const name =
      Icon === null ? null : (
        <Typography
          variant="caption"
          noWrap
          sx={{ display: { xs: 'none', desktop: 'block' }, color: 'inherit' }}
        >
          {labels[kind]}
        </Typography>
      );
    const action = actions.find((candidate) => candidate.lane === kind) ?? null;
    const pressable = action !== null;
    const title = action?.label ?? labels[kind];

    return (
      <Stack
        key={kind}
        direction="row"
        component={pressable ? ButtonBase : 'div'}
        aria-hidden={pressable ? undefined : true}
        aria-label={pressable ? title : undefined}
        onClick={action?.onPress}
        data-kk-timeline-lane-key={kind}
        data-pressable={pressable}
        title={title}
        style={LANE_PLACES[kind]}
        sx={(theme) => ({
          position: 'absolute',
          left: 0,
          right: 0,
          alignItems: 'center',
          justifyContent: { xs: 'center', desktop: 'flex-start' },
          gap: 0.5,
          px: { xs: 0, desktop: 1 },
          color: 'text.secondary',
          ...(kind === 'ruler' ? RULER_LINE : {}),
          '&[data-pressable="true"]': {
            color: 'text.primary',
            cursor: 'pointer',
            ...focusRing(theme),
          },
        })}
      >
        {icon}
        {name}
      </Stack>
    );
  });

  return (
    <Box
      data-kk-timeline-lane-keys
      sx={{
        position: 'relative',
        flexShrink: 0,
        width: LANE_KEY_WIDTH,
        borderRightWidth: kkTokens.line.hair,
        borderRightStyle: 'solid',
        borderRightColor: 'divider',
      }}
    >
      {keys}
    </Box>
  );
};
