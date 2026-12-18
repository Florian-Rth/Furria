import Box from '@mui/material/Box';
import type { CSSObject, Theme } from '@mui/material/styles';
import type { FC } from 'react';

const LINE_PAINT = (theme: Theme): CSSObject => {
  const ink = (theme.vars ?? theme).palette.text.primary;

  return {
    position: 'relative',
    marginLeft: theme.spacing(10.5),
    height: theme.spacing(0.75),
    backgroundColor: ink,
    '&::before': {
      content: '""',
      position: 'absolute',
      left: 0,
      top: theme.spacing(-0.5),
      width: theme.spacing(1.75),
      height: theme.spacing(1.75),
      borderRadius: '50%',
      backgroundColor: ink,
    },
  };
};

export const LiveMonitorStageLine: FC = () => <Box aria-hidden sx={LINE_PAINT} />;
