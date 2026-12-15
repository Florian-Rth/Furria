import Checkbox from '@mui/material/Checkbox';
import type { ChangeEvent, FC } from 'react';
import type { KkSx } from './kk-sx';

interface KkTickBoxProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  sx?: KkSx;
}

export const KkTickBox: FC<KkTickBoxProps> = ({
  label,
  checked,
  onChange,
  disabled = false,
  sx,
}) => {
  const change = (_event: ChangeEvent<HTMLInputElement>, nextChecked: boolean): void => {
    onChange(nextChecked);
  };

  return (
    <Checkbox
      data-kk-tick-box
      checked={checked}
      onChange={change}
      disabled={disabled}
      slotProps={{ input: { 'aria-label': label } }}
      sx={[{ flexShrink: 0, alignSelf: 'center' }, ...(Array.isArray(sx) ? sx : [sx])]}
    />
  );
};
