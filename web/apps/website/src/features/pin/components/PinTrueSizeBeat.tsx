import { kkTokens } from '@furria/ui/tokens';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { PIN_TRUE_SIZE_COPY } from '../pin-content';
import {
  PIN_SPECS_DESKTOP_LEAD_SCREENS,
  PIN_SPECS_LEAD_SCREENS,
  PIN_TRUE_SIZE_COPY_IN,
  PIN_TRUE_SIZE_COPY_OUT,
  PIN_TRUE_SIZE_LEAD_SCREENS,
} from '../pin-sections';
import { PinExperience } from './PinExperience/PinExperience';

const TRUE_SIZE_MEDIA = '@media (pointer: coarse) and (max-width: 599px)';
const [COPY_IN_START, COPY_IN_END] = PIN_TRUE_SIZE_COPY_IN;
const [COPY_OUT_START, COPY_OUT_END] = PIN_TRUE_SIZE_COPY_OUT;
const SCREENS = 'var(--pin-specs-screens, -1)';
const COPY_ENTRY = `clamp(0, (${SCREENS} - ${COPY_IN_START}) / ${COPY_IN_END - COPY_IN_START}, 1)`;
const COPY_EXIT = `clamp(0, (${COPY_OUT_END} - ${SCREENS}) / ${COPY_OUT_END - COPY_OUT_START}, 1)`;
const COPY_PRESENCE = `min(${COPY_ENTRY}, ${COPY_EXIT})`;

export const PinTrueSizeBeat: FC = () => (
  <Box
    sx={{
      height: {
        xs: `${PIN_SPECS_LEAD_SCREENS * 100}lvh`,
        md: `${PIN_SPECS_DESKTOP_LEAD_SCREENS * 100}lvh`,
      },
      [TRUE_SIZE_MEDIA]: { height: `${PIN_TRUE_SIZE_LEAD_SCREENS * 100}lvh` },
    }}
  >
    <Stack
      sx={(theme) => ({
        display: 'none',
        position: 'sticky',
        top: 0,
        height: '100lvh',
        justifyContent: 'flex-end',
        gap: 1.5,
        px: kkTokens.layout.gutterX,
        pb: `calc(${theme.spacing(5)} + env(safe-area-inset-bottom))`,
        opacity: COPY_PRESENCE,
        transform: `translateY(calc((1 - ${COPY_PRESENCE}) * -${theme.spacing(2)}))`,
        [TRUE_SIZE_MEDIA]: { display: 'flex' },
      })}
    >
      <PinExperience.Headline variant="display">
        {PIN_TRUE_SIZE_COPY.headline}
      </PinExperience.Headline>
      <PinExperience.Line>{PIN_TRUE_SIZE_COPY.line}</PinExperience.Line>
      <PinExperience.Caption>{PIN_TRUE_SIZE_COPY.caption}</PinExperience.Caption>
    </Stack>
  </Box>
);
