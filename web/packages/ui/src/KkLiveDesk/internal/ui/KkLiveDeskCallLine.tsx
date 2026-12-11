import Stack from '@mui/material/Stack';
import type { CSSObject, Theme } from '@mui/material/styles';
import type { FC } from 'react';
import { KkIcon } from '../../../KkIcon';
import { kkTokens } from '../../../tokens';
import type { KkLiveDeskCall } from '../../live-desk-types';
import { callInkOf, deskRulePaint } from '../live-desk-paint';

const linePaintOf =
  (call: KkLiveDeskCall) =>
  (theme: Theme): CSSObject => ({
    ...deskRulePaint(theme),
    alignItems: 'center',
    gap: 1,
    minWidth: 0,
    pt: 1.25,
    borderTopWidth: kkTokens.line.hair,
    typography: 'body2',
    fontWeight: 700,
    lineHeight: 1.25,
    ...callInkOf(call.tone)(theme),
    '& [data-kk-icon]': call.tone === 'waiting' ? { animation: kkTokens.motion.breath } : {},
  });

interface KkLiveDeskCallLineProps {
  call: KkLiveDeskCall;
}

export const KkLiveDeskCallLine: FC<KkLiveDeskCallLineProps> = ({ call }) => (
  <Stack
    direction="row"
    component="p"
    aria-live="polite"
    data-kk-live-call={call.tone}
    sx={[linePaintOf(call), { m: 0 }]}
  >
    <KkIcon name="campaign" size="small" />
    <span>{call.text}</span>
  </Stack>
);
