import type { SxProps, Theme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import type { FC } from 'react';
import type { PinPartLabelId } from '../../../../pin-content';
import { PIN_PART_LABELS } from '../../../../pin-content';
import { usePinPartLabel } from '../logic/use-pin-part-label';

interface PinPartLabelProps {
  id: PinPartLabelId;
}

const LABEL_SX: SxProps<Theme> = (theme) => ({
  position: 'absolute',
  top: 0,
  left: 0,
  color: 'text.primary',
  whiteSpace: 'nowrap',
  opacity: 0,
  visibility: 'hidden',
  textShadow: `0 0 ${theme.spacing(1.5)} ${(theme.vars ?? theme).palette.common.black}`,
});

export const PinPartLabel: FC<PinPartLabelProps> = ({ id }) => {
  const labelRef = usePinPartLabel(id);

  return (
    <Typography ref={labelRef} variant="caption" sx={LABEL_SX}>
      {PIN_PART_LABELS[id]}
    </Typography>
  );
};
