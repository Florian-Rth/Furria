import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { KkIconButton } from './KkIconButton';
import type { KkSx } from './kk-sx';
import { kkTokens } from './tokens';

export interface KkQuantityStepLabels {
  less: string;
  more: string;
}

interface KkQuantityStepperProps {
  value: number;
  min: number;
  max: number;
  labels: KkQuantityStepLabels;
  onChange: (value: number) => void;
  disabled?: boolean;
  sx?: KkSx;
}

export const KkQuantityStepper: FC<KkQuantityStepperProps> = ({
  value,
  min,
  max,
  labels,
  onChange,
  disabled = false,
  sx,
}) => {
  const less = (): void => onChange(value - 1);
  const more = (): void => onChange(value + 1);
  const cannotLess = disabled || value <= min;
  const cannotMore = disabled || value >= max;

  return (
    <Stack
      direction="row"
      data-kk-quantity-stepper
      sx={[
        {
          alignItems: 'center',
          borderWidth: kkTokens.line.hair,
          borderStyle: 'solid',
          borderColor: 'divider',
          borderRadius: `${kkTokens.radius.pill}px`,
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      <KkIconButton
        label={labels.less}
        icon="subtract"
        size="small"
        disabled={cannotLess}
        onClick={less}
      />
      <Box
        component="output"
        aria-live="polite"
        sx={{ minWidth: '1.5rem', textAlign: 'center', typography: 'body2', fontWeight: 800 }}
      >
        {value}
      </Box>
      <KkIconButton
        label={labels.more}
        icon="add"
        size="small"
        disabled={cannotMore}
        onClick={more}
      />
    </Stack>
  );
};
