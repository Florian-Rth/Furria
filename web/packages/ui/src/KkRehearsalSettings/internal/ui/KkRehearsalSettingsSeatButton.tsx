import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import type { FC } from 'react';
import { rehearsalReach } from '../../../internal/rehearsal-paint';
import { KkIcon } from '../../../KkIcon';
import { seatRow } from '../settings-paint';
import type { SeatTone } from './KkRehearsalSettingsSeatLabel';
import { KkRehearsalSettingsSeatLabel } from './KkRehearsalSettingsSeatLabel';

const DISABLED_OPACITY = 0.45;

export type SeatButtonIcon = 'chevron' | 'swap';

interface KkRehearsalSettingsSeatButtonProps {
  number: number | null;
  name: string;
  meta: string | null;
  tone: SeatTone;
  icon: SeatButtonIcon;
  ariaLabel?: string;
  disabled?: boolean;
  onSelect: () => void;
}

export const KkRehearsalSettingsSeatButton: FC<KkRehearsalSettingsSeatButtonProps> = ({
  number,
  name,
  meta,
  tone,
  icon,
  ariaLabel,
  disabled = false,
  onSelect,
}) => (
  <Box component="li">
    <ButtonBase
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={onSelect}
      sx={[
        rehearsalReach,
        seatRow,
        {
          width: '100%',
          justifyContent: 'flex-start',
          '&.Mui-disabled': { opacity: DISABLED_OPACITY },
        },
      ]}
    >
      <KkRehearsalSettingsSeatLabel number={number} name={name} meta={meta} tone={tone} />
      <KkIcon name={icon} size="small" sx={{ color: 'text.disabled' }} />
    </ButtonBase>
  </Box>
);
