import ButtonBase from '@mui/material/ButtonBase';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { FC, ReactNode } from 'react';

interface PinSheetRowProps {
  icon: ReactNode;
  label: string;
  primary?: boolean;
  onClick: () => void;
}

export const PinSheetRow: FC<PinSheetRowProps> = ({ icon, label, primary = false, onClick }) => {
  const tone = primary ? 'primary' : 'plain';

  return (
    <ButtonBase
      data-row-tone={tone}
      onClick={onClick}
      sx={(theme) => ({
        width: '100%',
        minHeight: theme.spacing(9),
        px: 2,
        gap: 2,
        justifyContent: 'flex-start',
        borderRadius: theme.spacing(1.5),
        color: 'text.primary',
        textAlign: 'left',
        '&[data-row-tone="primary"]': {
          bgcolor: 'text.primary',
          color: 'background.default',
          justifyContent: 'center',
        },
        '&:hover': { bgcolor: 'action.hover' },
        '&[data-row-tone="primary"]:hover': { bgcolor: 'text.primary' },
        '&:focus-visible': {
          outline: `${theme.spacing(0.375)} solid var(--mui-palette-text-primary)`,
          outlineOffset: theme.spacing(0.25),
        },
      })}
    >
      <Stack sx={{ alignItems: 'center', justifyContent: 'center' }}>{icon}</Stack>
      <Typography variant="subtitle1" component="span">
        {label}
      </Typography>
    </ButtonBase>
  );
};
