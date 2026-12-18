import Box from '@mui/material/Box';
import type { CSSObject, Theme } from '@mui/material/styles';
import type { FC } from 'react';
import { kkTokens } from '../../../tokens';

const CAP = 9;

const breakPaint = (theme: Theme): CSSObject => {
  const ink = (theme.vars ?? theme).palette.text.primary;

  return {
    position: 'relative',
    height: kkTokens.line.page,
    ml: 1.5,
    bgcolor: ink,
    '&::before': {
      content: '""',
      position: 'absolute',
      left: -CAP / 2,
      top: (kkTokens.line.page - CAP) / 2,
      width: CAP,
      height: CAP,
      borderRadius: '50%',
      bgcolor: ink,
    },
  };
};

export const KkLiveDeskOrderBreak: FC = () => (
  <Box aria-hidden data-kk-live-order-break sx={breakPaint} />
);
