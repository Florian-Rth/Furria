import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { FC } from 'react';
import { kkTokens } from '../../../tokens';
import { numberColumn, thumbFrame } from '../steps-paint';

const ROW_HEIGHT = 6;

interface KkRehearsalStepsGapProps {
  text: string;
}

export const KkRehearsalStepsGap: FC<KkRehearsalStepsGapProps> = ({ text }) => (
  <Stack
    component="li"
    direction="row"
    sx={(theme) => ({
      minHeight: theme.spacing(ROW_HEIGHT),
      alignItems: 'center',
      gap: 1.5,
      pl: 1.25,
      pr: 1.5,
    })}
  >
    <Box aria-hidden sx={numberColumn} />
    <Box
      aria-hidden
      sx={[
        thumbFrame,
        {
          backgroundColor: 'transparent',
          borderWidth: kkTokens.line.hair,
          borderStyle: 'dashed',
          borderColor: 'divider',
        },
      ]}
    />
    <Typography variant="caption" noWrap sx={{ fontWeight: 600, color: 'text.disabled' }}>
      {text}
    </Typography>
  </Stack>
);
