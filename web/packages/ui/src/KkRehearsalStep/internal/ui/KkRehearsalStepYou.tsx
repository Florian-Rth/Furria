import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import type { CSSObject } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import type { FC } from 'react';
import { kkTokens } from '../../../tokens';

const DOT_SIDE = 12;

export type StepYouState = 'moves' | 'stays';

const DOTS: Record<StepYouState, CSSObject> = {
  moves: { backgroundColor: 'warning.main' },
  stays: {
    borderWidth: kkTokens.line.hair,
    borderStyle: 'solid',
    borderColor: 'text.disabled',
  },
};

const TEXTS: Record<StepYouState, string> = { moves: 'text.primary', stays: 'text.secondary' };

interface KkRehearsalStepYouProps {
  text: string;
  state: StepYouState;
}

export const KkRehearsalStepYou: FC<KkRehearsalStepYouProps> = ({ text, state }) => (
  <Stack direction="row" sx={{ alignItems: 'center', gap: 1.25, px: 0.5 }}>
    <Box
      aria-hidden
      sx={{ flexShrink: 0, width: DOT_SIDE, height: DOT_SIDE, borderRadius: '50%', ...DOTS[state] }}
    />
    <Typography variant="subtitle2" sx={{ fontWeight: 700, color: TEXTS[state] }}>
      {text}
    </Typography>
  </Stack>
);
