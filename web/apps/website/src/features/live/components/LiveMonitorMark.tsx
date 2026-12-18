import Box from '@mui/material/Box';
import type { CSSObject, Theme } from '@mui/material/styles';
import type { FC } from 'react';

const MARK_PAINTS = {
  done: (theme: Theme): CSSObject => ({
    backgroundColor: (theme.vars ?? theme).palette.text.primary,
  }),
  open: (theme: Theme): CSSObject => ({
    boxShadow: `inset 0 0 0 3px ${(theme.vars ?? theme).palette.text.secondary}`,
  }),
} as const;

interface LiveMonitorMarkProps {
  done: boolean;
}

export const LiveMonitorMark: FC<LiveMonitorMarkProps> = ({ done }) => {
  const paint = done ? MARK_PAINTS.done : MARK_PAINTS.open;

  return (
    <Box
      component="span"
      aria-hidden
      sx={[
        {
          flexShrink: 0,
          width: (theme) => theme.spacing(2.25),
          height: (theme) => theme.spacing(2.25),
          borderRadius: '50%',
        },
        paint,
      ]}
    />
  );
};
