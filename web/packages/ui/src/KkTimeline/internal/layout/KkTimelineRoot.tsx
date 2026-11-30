import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import type { FC, HTMLAttributes, PropsWithChildren, ReactNode } from 'react';
import { raisedSurface } from '../../../internal/raised-surface';
import { kkTokens } from '../../../tokens';
import { LANE_KEY_WIDTH } from '../lane-sizes';
import type { KkTimelineDensity, KkTimelineRows } from '../timeline-paint';
import { COUNT_BAND, COUNT_BAND_VAR, rowVarsOf, TIMELINE_DENSITIES } from '../timeline-paint';
import { KkTimelineCentre } from '../ui/KkTimelineCentre';

const COUNTED = '&:has([data-kk-timeline-count-text])';

export type KkTimelineHandlers = Pick<
  HTMLAttributes<HTMLDivElement>,
  'onPointerDown' | 'onPointerMove' | 'onPointerUp' | 'onPointerCancel' | 'onLostPointerCapture'
>;

export interface KkTimelineWork {
  areaRef: (node: HTMLDivElement | null) => void;
  handlers: KkTimelineHandlers;
}

interface KkTimelineRootProps extends PropsWithChildren {
  label: string;
  density: KkTimelineDensity;
  rows: KkTimelineRows;
  work: KkTimelineWork;
  keys: ReactNode;
  overlay: ReactNode;
}

export const KkTimelineRoot: FC<KkTimelineRootProps> = ({
  label,
  density,
  rows,
  work,
  keys,
  overlay,
  children,
}) => {
  const { height } = TIMELINE_DENSITIES[density];
  const rowVars = rowVarsOf(density, rows);
  const hair = `${kkTokens.line.hair}px`;
  const workLeft =
    keys === null
      ? hair
      : {
          xs: `calc(${LANE_KEY_WIDTH.xs} + ${hair})`,
          desktop: `calc(${LANE_KEY_WIDTH.desktop} + ${hair})`,
        };
  const radius = `${kkTokens.radius.base}px`;
  const clipRadius =
    keys === null
      ? { borderRadius: radius }
      : { borderTopRightRadius: radius, borderBottomRightRadius: radius };

  return (
    <Box
      role="group"
      aria-label={label}
      sx={{
        ...rowVars,
        [COUNTED]: { [COUNT_BAND_VAR]: COUNT_BAND },
        position: 'relative',
        height,
        minWidth: 0,
      }}
    >
      <Stack
        direction="row"
        sx={(theme) => ({
          position: 'absolute',
          inset: 0,
          borderRadius: radius,
          borderWidth: kkTokens.line.hair,
          borderStyle: 'solid',
          borderColor: 'divider',
          overflow: 'clip',
          ...raisedSurface(theme),
        })}
      >
        {keys}
      </Stack>
      <Box
        ref={work.areaRef}
        data-kk-timeline={density}
        {...work.handlers}
        sx={{
          position: 'absolute',
          top: kkTokens.line.hair,
          bottom: kkTokens.line.hair,
          right: kkTokens.line.hair,
          left: workLeft,
          cursor: 'grab',
        }}
      >
        <Box
          data-kk-timeline-view
          sx={{
            position: 'absolute',
            inset: 0,
            overflow: 'clip',
            ...clipRadius,
          }}
        >
          {children}
          <KkTimelineCentre />
        </Box>
        {overlay}
      </Box>
    </Box>
  );
};
