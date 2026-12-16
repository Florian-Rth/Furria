import { kkTokens } from '@furria/ui/tokens';
import type { SxProps, Theme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import type { FC, PropsWithChildren, Ref } from 'react';

interface PinEyebrowProps extends PropsWithChildren {
  textRef?: Ref<HTMLParagraphElement>;
  sx?: SxProps<Theme>;
}

export const PinEyebrow: FC<PinEyebrowProps> = ({ textRef, sx, children }) => {
  const sxList = Array.isArray(sx) ? sx : [sx];

  return (
    <Typography
      ref={textRef}
      variant="overline"
      component="p"
      sx={[{ ...kkTokens.eyebrow, color: 'text.secondary', width: 'fit-content' }, ...sxList]}
    >
      {children}
    </Typography>
  );
};
