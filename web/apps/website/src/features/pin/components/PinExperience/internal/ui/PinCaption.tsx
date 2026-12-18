import type { SxProps, Theme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import type { FC, PropsWithChildren } from 'react';

interface PinCaptionProps extends PropsWithChildren {
  sx?: SxProps<Theme>;
}

export const PinCaption: FC<PinCaptionProps> = ({ sx, children }) => {
  const sxList = Array.isArray(sx) ? sx : [sx];

  return (
    <Typography
      variant="body1"
      component="p"
      sx={[
        { color: 'text.primary', textWrap: 'pretty', width: 'fit-content', maxWidth: '28rem' },
        ...sxList,
      ]}
    >
      {children}
    </Typography>
  );
};
