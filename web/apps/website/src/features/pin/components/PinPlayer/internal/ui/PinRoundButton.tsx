import ButtonBase from '@mui/material/ButtonBase';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { FC, ReactNode } from 'react';

const SHADE = 'color-mix(in srgb, var(--mui-palette-common-black) 85%, transparent)';

interface PinRoundButtonProps {
  icon: ReactNode;
  label: string;
  disabled?: boolean;
  hidden?: boolean;
  onClick: () => void;
}

export const PinRoundButton: FC<PinRoundButtonProps> = ({
  icon,
  label,
  disabled = false,
  hidden = false,
  onClick,
}) => (
  <ButtonBase
    disabled={disabled}
    onClick={onClick}
    data-pin-round-hidden={hidden}
    sx={(theme) => ({
      flexDirection: 'column',
      gap: 0.5,
      borderRadius: theme.spacing(1),
      color: 'text.primary',
      transition: 'opacity 0.3s ease',
      '&.Mui-disabled': { opacity: 0.3 },
      '[data-pin-mode="ready"] &, &[data-pin-round-hidden="true"]': { visibility: 'hidden' },
      '&:focus-visible': {
        outline: `${theme.spacing(0.375)} solid var(--mui-palette-common-white)`,
        outlineOffset: theme.spacing(0.5),
      },
    })}
  >
    <Stack
      sx={(theme) => ({
        width: theme.spacing(7),
        height: theme.spacing(7),
        [theme.breakpoints.up('md')]: { width: theme.spacing(8), height: theme.spacing(8) },
        borderRadius: '50%',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: 'action.selected',
      })}
    >
      {icon}
    </Stack>
    <Typography
      variant="subtitle1"
      component="span"
      sx={(theme) => ({
        color: 'text.primary',
        lineHeight: 1.2,
        textShadow: `0 0 ${theme.spacing(1.5)} ${SHADE}, 0 0 ${theme.spacing(0.5)} ${SHADE}`,
      })}
    >
      {label}
    </Typography>
  </ButtonBase>
);
