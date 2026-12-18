import Stack from '@mui/material/Stack';
import type { CSSObject, Theme } from '@mui/material/styles';
import Tooltip from '@mui/material/Tooltip';
import type { FC } from 'react';
import { KkIcon } from '../../../KkIcon';
import { kkTokens } from '../../../tokens';
import type { KkLiveDeskCall } from '../../live-desk-types';
import { callInkOf } from '../live-desk-paint';

const markPaintOf =
  (call: KkLiveDeskCall) =>
  (theme: Theme): CSSObject => ({
    alignItems: 'center',
    justifyContent: 'center',
    width: '2rem',
    height: '2rem',
    flexShrink: 0,
    ...callInkOf(call.tone)(theme),
    ...(call.tone === 'waiting' ? { animation: kkTokens.motion.breath } : {}),
  });

interface KkLiveDeskCallMarkProps {
  call: KkLiveDeskCall;
}

export const KkLiveDeskCallMark: FC<KkLiveDeskCallMarkProps> = ({ call }) => (
  <Tooltip title={call.text}>
    <Stack
      component="span"
      role="img"
      aria-label={call.text}
      data-kk-live-call={call.tone}
      sx={markPaintOf(call)}
    >
      <KkIcon name="campaign" size="small" />
    </Stack>
  </Tooltip>
);
