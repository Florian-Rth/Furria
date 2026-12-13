import { kkTokens } from '@furria/ui/tokens';
import type { SxProps, Theme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import type { FC, PropsWithChildren } from 'react';

type LiveMonitorEyebrowTone = 'call' | 'ink' | 'muted';
type LiveMonitorEyebrowSize = 'large' | 'small';

const SIZE_VARIANTS = { large: 'h3', small: 'subtitle2' } as const;

const TONE_PAINTS = {
  call: { color: 'primary.main' },
  ink: { color: 'text.primary' },
  muted: { color: 'text.disabled' },
} as const;

interface LiveMonitorEyebrowProps extends PropsWithChildren {
  tone?: LiveMonitorEyebrowTone;
  size?: LiveMonitorEyebrowSize;
  sx?: SxProps<Theme>;
}

export const LiveMonitorEyebrow: FC<LiveMonitorEyebrowProps> = ({
  tone = 'muted',
  size = 'large',
  sx,
  children,
}) => (
  <Typography
    variant={SIZE_VARIANTS[size]}
    component="p"
    sx={[
      {
        ...kkTokens.eyebrow,
        fontFamily: kkTokens.font.body,
        fontWeight: 900,
        lineHeight: 1,
        textTransform: 'uppercase',
        whiteSpace: 'nowrap',
      },
      TONE_PAINTS[tone],
      ...(Array.isArray(sx) ? sx : [sx]),
    ]}
  >
    {children}
  </Typography>
);
