import type { SxProps, Theme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import type { FC, PropsWithChildren } from 'react';

interface PinLineProps extends PropsWithChildren {
  sx?: SxProps<Theme>;
}

export const PinLine: FC<PinLineProps> = ({ sx, children }) => {
  const sxList = Array.isArray(sx) ? sx : [sx];

  return (
    <Typography
      variant="subtitle1"
      component="p"
      sx={[
        { color: 'text.primary', textWrap: 'pretty', width: 'fit-content', maxWidth: '30rem' },
        ...sxList,
      ]}
    >
      {children}
    </Typography>
  );
};
