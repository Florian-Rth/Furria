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
      variant="body2"
      sx={[
        { color: 'text.secondary', textWrap: 'pretty', width: 'fit-content', maxWidth: '26rem' },
        ...sxList,
      ]}
    >
      {children}
    </Typography>
  );
};
